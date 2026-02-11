import crypto from "crypto"
import ParentProfile from "../models/ParentProfile.js";
import Institution from "../models/Institution.js";
import TeacherProfile from "../models/TeacherProfile.js";
import User from "../models/User.js";
export const razorpayWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    const signature = crypto
      .createHmac("sha256", secret)
      .update(req.body) // raw buffer
      .digest("hex");

    const razorpaySignature = req.headers["x-razorpay-signature"];

    if (signature !== razorpaySignature) {
      return res.status(400).send("Invalid signature");
    }

    const event = JSON.parse(req.body.toString());

    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;

      const paymentId = payment.id;
      const userId = payment.notes.userId;
      const credits = Number(payment.notes.credits);
      const userRole = payment.notes.userRole;

      console.log(`Payment captured: ${paymentId}, User: ${userId}, Credits: ${credits}, Role: ${userRole}`);

      // Add credits based on user role
      if (userRole === "teacher" || userRole === "tutor") {
        await TeacherProfile.findOneAndUpdate(
          { userId },
          { $inc: { credits } }
        );
      } else if (userRole === "parent") {
        await ParentProfile.findOneAndUpdate(
          { userId },
          { $inc: { credits } }
        );
      } else if (userRole === "institute") {
        await Institution.findOneAndUpdate(
          { owner: userId },
          { $inc: { credits } }
        );
      }

      console.log(`Credits added successfully for user ${userId}`);
    }

    res.json({ status: "ok" });
  } catch (error) {
    console.error("Webhook error:", error);
    res.status(500).json({ error: "Webhook processing failed" });
  }
};