import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger";

const requestLogger = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    logger.info({
        requestId: req.requestId,
        method: req.method,
        route: req.originalUrl,
        ip: req.ip,
         userAgent: req.headers["user-agent"]
    }, "Incoming Request");

    next();
};

export default requestLogger;