import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

const authMiddleware = (req: Request,res: Response,next: NextFunction) => {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return next(new AppError("No token provided", 401));
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = verifyToken(token);

        // attach safely
        (req as any).user = decoded;

        next();
    } catch (err) {
        return next(new AppError("Invalid or expired token", 401));
    }
};

export default authMiddleware;