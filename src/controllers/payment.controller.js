import { createOrder, getCreditPacks } from "../services/razorpay.service.js";
export const createOrderController = async (req, res) => {
  try {
    const { userId, packId, userRole } = req.body;
    const order = await createOrder(userId, packId, userRole);
    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
export const getCreditPacksController = async (req, res) => {
  try {
        console.log("Credit packs route hit");
    const packs = await getCreditPacks(); // ✅ FIX
    res.json(packs);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};