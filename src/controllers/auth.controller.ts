import { Response } from "express";
import logger from "../utils/logger";
import { AppError } from "../utils/AppError";
import sendResponse from "../utils/sendResponse";
import asyncHandler from "../utils/asyncHandler";
import { AuthRequest } from "../types/request.types";
import { loginUser, registerUser, refreshAccessToken, logoutUser } from "../services/auth.service";
import { CONSTANTS } from "../config/constants";

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {

    const { email, password } = req.body;

    logger.info({
        requestId: req.requestId,
        email
    }, "Login attempt");

    const deviceInfo =
        req.headers["user-agent"] || "unknown";

    const ip = req.ip || "unknown";

    const tokens = await loginUser(
        email,
        password,
        deviceInfo,
        ip
    );

    logger.info({
        requestId: req.requestId,
        userId: tokens.sessionId
    }, "Login successful");

    res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: CONSTANTS.REFRESH_COOKIE_MAX_AGE
    });

    return sendResponse(res, 200, {
        message: "Login successful",
        data: {
            accessToken: tokens.accessToken,
         }
    });
}
);



export const register = asyncHandler(async (req: AuthRequest, res: Response) => {

    const { email, password } = req.body;

    const result = await registerUser(email, password);

    if (!result) {
        throw new AppError(
            "User already exists",
            400
        );
    }

    return sendResponse(res, 201, {
        message: "User registered successfully",
        data: null
    });
}
);



export const refreshToken = asyncHandler(async (
    req: AuthRequest,
    res: Response
) => {

    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        throw new AppError(
            "Refresh token required",
            400
        );
    }

    const tokens = await refreshAccessToken(refreshToken);

    // IMPORTANT:
    // Refresh token rotation ke baad browser/postman cookie update karo
    res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: CONSTANTS.REFRESH_COOKIE_MAX_AGE
    });

    return sendResponse(res, 200, {
        message: "Token refreshed successfully",
        data: {
            accessToken: tokens.accessToken,

            // Testing ke liye rakh sakta hai.
            // Production me normally nahi bhejte.
            refreshToken: tokens.refreshToken
        }
    });
});



export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {

    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        throw new AppError(
            "Refresh token required",
            400
        );
    }

    await logoutUser(refreshToken);

    res.clearCookie("refreshToken");

    return sendResponse(res, 200, {
        message: "Logout successful",
        data: null
    });
}
);