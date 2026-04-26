import express from "express";
import { verifyToken, isAdmin } from "../middleware/authMiddleware.js";
import { getRecommendations, getDashboardStats } from "../controllers/analyticsController.js";

const router = express.Router();

router.post("/recommendations", getRecommendations);
router.get("/dashboard", verifyToken, isAdmin, getDashboardStats);

export default router;