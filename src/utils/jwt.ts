import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { JwtPayload } from "../types/auth.types";
import {CONSTANTS} from "../config/constants";

export const generateAccessToken = (payload: JwtPayload) => {
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: CONSTANTS.ACCESS_TOKEN_EXPIRY
    });
};

export const generateRefreshToken = (payload: { id: number }) => {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
        expiresIn: CONSTANTS.REFRESH_TOKEN_EXPIRY
    });
};

export const verifyToken = (token: string) => {
    return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
};