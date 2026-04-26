import express from "express";
import { register, login } from "../controllers/authentication.js";
import validateRequest from "../middleware/validateRequest.js";
import { registerValidation, loginValidation } from "../middleware/validation.js";

const router = express.Router();

router.post("/register", registerValidation, validateRequest, register);
router.post("/login", loginValidation, validateRequest, login);

export default router;