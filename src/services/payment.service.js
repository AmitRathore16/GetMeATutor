import razorpay from "../config/razorpay.js";
import { CREDIT_PACKS } from "../config/creditPacks.js";
import crypto from "crypto";
import axios from "axios";

import Institution from "../models/Institution.js";
import ParentProfile from "../models/ParentProfile.js";
import TeacherProfile from "../models/TeacherProfile.js";
import Transaction from "../models/Transaction.js";

export const createOrder = async (userId, packId, userRole) => {
  const pack = CREDIT_PACKS[packId];

  if (!pack) {
    throw new Error("Invalid credit pack");
  }

  const order = await razorpay.orders.create({
    amount: pack.amount,
    currency: "INR",
    receipt: `rcpt_${Date.now()}`,
    notes: {
      userId,
      credits: pack.credits,
      userRole,
    },
  });

  return order;
};

export const verifyPaymentAndAddCredits = async (req, res) => {
  try {
    console.log("---- VERIFY START ----");
    console.log("REQ BODY:", req.body);

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
      userRole,
    } = req.body;

    console.log("Checking signature...");

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    console.log("Expected:", expectedSignature);
    console.log("Received:", razorpay_signature);

    if (expectedSignature !== razorpay_signature) {
      console.log("❌ Signature mismatch");
      return res.status(400).json({ error: "Invalid signature" });
    }

    console.log("✅ Signature OK");

    console.log("Checking duplicate...");
    const existing = await Transaction.findOne({
      referenceId: razorpay_payment_id,
    });

    if (existing) {
      console.log("Duplicate payment");
      return res.json({ success: true, duplicate: true });
    }

    console.log("Fetching payment from Razorpay...");

    const auth = Buffer.from(
      `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
    ).toString("base64");

    const paymentRes = await axios.get(
      `https://api.razorpay.com/v1/payments/${razorpay_payment_id}`,
      {
        headers: { Authorization: `Basic ${auth}` },
      }
    );

    console.log("Payment response:", paymentRes.data);

    const payment = paymentRes.data;

    if (payment.status !== "captured") {
      console.log("Payment status:", payment.status);
      return res.json({ success: true, message: "Waiting for capture" });
    }

    const credits = Number(payment.notes?.credits);
    console.log("Credits:", credits);

    if (!credits) {
      console.log("❌ No credits found in notes");
      return res.status(400).json({ error: "Invalid credits" });
    }

    console.log("Updating profile...");

    let profile;
    let profileModel;

    if (userRole === "institute") {
      profileModel = "Institution";
      profile = await Institution.findOneAndUpdate(
        { owner: userId },
        { $inc: { credits } },
        { new: true }
      );
    }

    if (userRole === "parent") {
      profileModel = "ParentProfile";
      profile = await ParentProfile.findOneAndUpdate(
        { userId },
        { $inc: { credits } },
        { new: true }
      );
    }

    if (userRole === "tutor"|| userRole === "teacher") {
      profileModel = "TeacherProfile";
      profile = await TeacherProfile.findOneAndUpdate(
        { userId },
        { $inc: { credits } },
        { new: true }
      );
    }

    if (!profile) {
      console.log("❌ Profile not found");
      return res.status(404).json({ error: "Profile not found" });
    }

    console.log("Saving transaction...");

    await Transaction.create({
      profileId: profile._id,
      profileModel,
      type: "CREDIT_PURCHASE",
      credits,
      reason: "PAYMENT",
      referenceId: razorpay_payment_id,
    });

    console.log("✅ SUCCESS. New credits:", profile.credits);

    return res.json({
      success: true,
      credits: profile.credits,
    });

  } catch (err) {
    console.error("🔥 VERIFY ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};


