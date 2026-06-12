import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

interface CustomRequest extends Request {
    user?: any;
}

const authorizeRoles = (...allowedRoles: string[]) => {

    return (req: CustomRequest, res: Response, next: NextFunction) => {

        const userRole = req.user?.role;

        if (
            !allowedRoles.includes(userRole)
        ) {

            return next(
                new AppError(
                    "Access denied",
                    403
                )
            )
        }

        next();
    };
};

export default authorizeRoles;