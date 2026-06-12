import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import logger from "../utils/logger";

export const errorMiddleware = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {

    // CENTRALIZED ERROR LOGGING
    logger.error({
        requestId: req.requestId,
        method: req.method,
        route: req.originalUrl,
        ip: req.ip,
        message: err.message,
        stack: err.stack
    }, "Request Failed");


    // Known controlled errors
    if (err instanceof AppError) {

        return res.status(err.statusCode).json({
            success: false,
            message: err.message
        });
    }


    // Unexpected unknown errors
    return res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
};