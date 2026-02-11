import { createOrder, verifyPaymentAndAddCredits } from "../services/payment.service.js";
import { CREDIT_PACKS } from "../config/creditPacks.js";

export const getCreditPacksController = (req, res) => {
  try {
    const packs = Object.entries(CREDIT_PACKS).map(([id, value]) => ({
      id,
      amount: value.amount,
      credits: value.credits,
    }));

    res.json(packs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch credit packs" });
  }
};
export const createOrderController = async (req, res) => {
  try {
    const { userId, packId, userRole } = req.body;

    const order = await createOrder(userId, packId, userRole);

    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const verifyPaymentController = async (req, res) => {
    console.log("VERIFY ROUTE HIT 🔥");
  await verifyPaymentAndAddCredits(req, res);
};
