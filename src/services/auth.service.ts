import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

import {createSession,findUserByEmail,insertUserIntoDB,findSessionByToken,updateSessionToken,revokeSession} from "../repositories/auth.repository";

import { generateRefreshToken, generateAccessToken } from "../utils/jwt";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import { CONSTANTS } from "../config/constants";
import { hashToken } from "../utils/hashToken";

 


// ---------------- LOGIN ----------------
export const loginUser = async (email: string,password: string,device: string,ip: string) => {

    const user = await findUserByEmail(email);
    if (!user) throw new AppError("Invalid credentials", 400);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new AppError("Invalid credentials", 400);

    // 1. create refresh token
    const refreshToken = generateRefreshToken({
        id: user.id
    });

    const refreshTokenHash = hashToken(refreshToken);

    // 2. session expiry
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + CONSTANTS.REFRESH_TOKEN_EXPIRY_DAYS);

    // 3. store session in DB
    const session = await createSession(
        user.id,
        refreshTokenHash,
        device,
        ip,
        expiresAt       
    );

    // 4. create access token (FIXED)
    const accessToken = generateAccessToken({
        userId: user.id,
        role: user.role || "USER",
        sessionId: session.id,
        email: user.email
    });

    return {
        accessToken,
        refreshToken,
        sessionId: session.id
    };
};


// ---------------- REGISTER ----------------
export const registerUser = async (email: string,password: string) => {

    const user = await findUserByEmail(email);

    if (user) {
        return false;
    }

    const hashedPassword = await bcrypt.hash(password, CONSTANTS.BCRYPT_SALT_ROUNDS);

    await insertUserIntoDB(email, hashedPassword);

    return true;
};


// ---------------- REFRESH TOKEN ----------------
export const refreshAccessToken = async (refreshToken: string) => {

    const decoded: any = jwt.verify(refreshToken,env.JWT_REFRESH_SECRET);

    const tokenHash = hashToken(refreshToken);

    const session = await findSessionByToken(tokenHash);

    if (!session) {
        throw new AppError("Session invalid or expired", 401);
    }

    // rotate refresh token
    const newRefreshToken = generateRefreshToken({
        id: decoded.id
    });

    const newHash = hashToken(newRefreshToken);

    await updateSessionToken(session.id, newHash);

    // FIXED access token
    const accessToken = generateAccessToken({
        userId: decoded.id,
        role: "USER",
        sessionId: session.id,
        email: undefined
    });

    return {
        accessToken,
        refreshToken: newRefreshToken
    };
};


// ---------------- LOGOUT ----------------
export const logoutUser = async (refreshToken: string) => {

    const tokenHash = hashToken(refreshToken);

    const session = await findSessionByToken(tokenHash);

    if (!session) {
        throw new AppError("Invalid refresh token", 401);
    }

    await revokeSession(session.id);
};