import express from "express";
import {
    createOrder,
    getOrders,
    getOrderById,
    updateOrder,
    deleteOrder,
} from "../controllers/orderController.js";
import { verifyToken, isAdmin } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import { orderValidation } from "../middleware/validation.js";

const router = express.Router();

router.post("/", verifyToken, orderValidation, validateRequest, createOrder);
router.get("/", verifyToken, getOrders);
router.get("/:id", verifyToken, getOrderById);
router.put("/:id", verifyToken, isAdmin, updateOrder);
router.delete("/:id", verifyToken, isAdmin, deleteOrder);

export default router;