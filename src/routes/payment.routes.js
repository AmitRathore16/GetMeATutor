import express from "express";
import {
  createOrderController,
  verifyPaymentController,
  getCreditPacksController
} from "../controllers/payment.controller.js";

const router = express.Router();
router.get("/credit-packs", getCreditPacksController);
router.post("/create-order", createOrderController);
router.post("/verify-payment", verifyPaymentController);

export default router;
