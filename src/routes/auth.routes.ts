import validate from "../middleware/validate";
import { Router, Response, NextFunction } from "express";
import authMiddleware from "../middleware/authMiddleware";
import authorizeRoles from "../middleware/authorizeRoles";
import {loginLimiter,registerLimiter} from "../middleware/rateLimiters";
import { loginSchema, registerSchema } from "../validations/auth.validation";
import { login, register, refreshToken, logout } from "../controllers/auth.controller";

const router = Router();

router.post("/logout", logout);
router.post("/refresh-token", refreshToken);
router.post("/login", loginLimiter, validate(loginSchema), login);
router.post("/register", registerLimiter, validate(registerSchema), register);
router.get("/admin-data",authMiddleware,authorizeRoles("ADMIN"),(req, res) => {res.json({ message: "Welcome Admin" });});
router.post("/testMid", authMiddleware, (req: any, res: Response, next: NextFunction) => {res.json({ message: 'Middleware is working' });})

export default router;
