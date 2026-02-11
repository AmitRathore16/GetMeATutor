import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    profileId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    profileModel: {
      type: String,
      required: true,
      enum: ["Institution", "ParentProfile", "TeacherProfile"],
    },

    type: {
      type: String,
      enum: ["CREDIT_PURCHASE", "CREDIT_DEBIT"],
      required: true,
    },

    credits: {
      type: Number,
      required: true,
    },

    reason: {
      type: String,
    },

    referenceId: {
      type: String, // Razorpay payment ID
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
