import crypto from "crypto";
import Institution from "../models/Institution.js";
import ParentProfile from "../models/ParentProfile.js";
import TeacherProfile from "../models/TeacherProfile.js";
import Transaction from "../models/Transaction.js";

export const razorpayWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    const signature = crypto
      .createHmac("sha256", secret)
      .update(req.body)
      .digest("hex");

    const razorpaySignature = req.headers["x-razorpay-signature"];

    if (signature !== razorpaySignature) {
      return res.status(400).send("Invalid signature");
    }

    const event = JSON.parse(req.body.toString());

    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;

      const userId = payment.notes.userId;
      const credits = Number(payment.notes.credits);
      const userRole = payment.notes.userRole;

      let profile;

      if (userRole === "institute") {
        profile = await Institution.findOneAndUpdate(
          { owner: userId },
          { $inc: { credits } },
          { new: true }
        );
      }

      if (userRole === "parent") {
        profile = await ParentProfile.findOneAndUpdate(
          { userId },
          { $inc: { credits } },
          { new: true }
        );
      }

      if (userRole === "tutor") {
        profile = await TeacherProfile.findOneAndUpdate(
          { userId },
          { $inc: { credits } },
          { new: true }
        );
      }

      if (!profile) {
        return res.status(400).send("Profile not found");
      }

      await Transaction.create({
        institution: profile._id,
        type: "CREDIT_PURCHASE",
        credits,
        reason: "Razorpay Credit Purchase",
        referenceId: payment.id,
      });
    }

    res.json({ status: "ok" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Webhook error");
  }
};
