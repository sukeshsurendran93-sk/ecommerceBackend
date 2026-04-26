import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import { profileUpdateValidation } from "../middleware/validation.js";
import {
    getUserProfile,
    updateUserProfile,
    deleteUserProfile,
} from "../controllers/userProfile.js";

const router = express.Router();

router.get("/", verifyToken, getUserProfile);
router.put("/", verifyToken, profileUpdateValidation, validateRequest, updateUserProfile);
router.delete("/", verifyToken, deleteUserProfile);

export default router;