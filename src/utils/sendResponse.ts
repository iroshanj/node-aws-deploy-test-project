import { Response } from "express";

interface ApiResponse<T> {
    success?: boolean;
    message: string;
    data?: T;
}

const sendResponse = <T>(
    res: Response,
    statusCode: number,
    responseObject: ApiResponse<T>
) => {

    return res.status(statusCode).json({
        success: responseObject.success ?? true,
        message: responseObject.message,
        data: responseObject.data ?? null
    });
};

export default sendResponse;