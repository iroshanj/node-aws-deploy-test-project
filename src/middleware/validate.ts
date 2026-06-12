import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { AppError } from "../utils/AppError";

const validate = (schema: ZodSchema) => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        const result = schema.safeParse(req.body);

        if (!result.success) {

            const errors = result.error.flatten();

            return next(
                new AppError(
                    JSON.stringify(errors.fieldErrors),
                    400
                )
            );
        }

        req.body = result.data;

        next();
    };
};

export default validate;