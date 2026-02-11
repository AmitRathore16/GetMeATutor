import express from "express";
import { createOrderController, getCreditPacksController } from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/create-order", createOrderController);
router.get("/credit-packs", getCreditPacksController);

export default router;