import razorpay from "../config/razorpay.js";
import { creditPacks } from "../config/creditPacks.js";

export const createOrder = async (userId, packId, userRole) => {
  const pack = creditPacks.find((p) => p.id === packId);

  if (!pack) {
    throw new Error("Invalid credit pack");
  }

  const options = {
    amount: pack.amount,
    currency: "INR",
    receipt: `receipt_${Date.now()}`,
    notes: {
      userId,
      credits: pack.credits,
      userRole,
    },
  };

  const order = await razorpay.orders.create(options);

  return order;
};
