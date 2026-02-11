import razorpay from "../config/razorpay.js";

const CREDIT_PACKS = {
  pack1: { amount: 83000, credits: 50, name: "Basic Pac" },      // ~$10
  pack2: { amount: 166000, credits: 120, name: "Popular Pack" },  // ~$20
  pack3: { amount: 373500, credits: 300, name: "Best Value" },    // ~$45
  pack4: { amount: 747000, credits: 650, name: "Premium Pack" },  // ~$90
};
export const getCreditPacks = () => {
  return Object.entries(CREDIT_PACKS).map(([id, pack]) => ({
    id,
    ...pack,
  }));
};
export const createOrder = async (userId, packId, userRole) => {
  const pack = CREDIT_PACKS[packId];
  if (!pack) throw new Error("Invalid pack");

  return await razorpay.orders.create({
    amount: pack.amount,
    currency: "INR",
    receipt: `rcpt_${Date.now()}`,
    notes: {
      userId,
      credits: pack.credits,
      userRole,
    },
  });
};