import pool from "../config/db";
import { hashToken } from "../utils/hashToken";

export const findUserByEmail = async (email: string) => {

    const result = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email]
    );

    return result.rows[0];
};

export const insertUserIntoDB = async (email: string, password: string) => {
    await pool.query(
        "INSERT INTO users (email, password, role) VALUES ($1, $2, $3)",
        [email, password, "USER"]
    );
}

export const saveTokenInDB = async (token: string, user_id: any) => {
    await pool.query(
        "UPDATE users SET refresh_token = $1 WHERE id = $2",
        [token, user_id]
    );
}

export const findUserByRefreshToken = async (refreshToken: string) => {

    const result = await pool.query(
        "SELECT * FROM users WHERE refresh_token = $1",
        [refreshToken]
    );

    return result.rows[0];
};

export const removeRefreshToken = async (userId: number) => {

    await pool.query(
        "UPDATE users SET refresh_token = NULL WHERE id = $1",
        [userId]
    );
};

export const saveRefreshToken = async (userId: number,refreshToken: string,deviceInfo: string,ipAddress: string,expiresAt: Date) => {
    const tokenHash = hashToken(refreshToken);

    await pool.query(
        `INSERT INTO user_refresh_tokens 
        (user_id, token_hash, device_info, ip_address, expires_at)
        VALUES ($1, $2, $3, $4, $5)`,
        [userId, tokenHash, deviceInfo, ipAddress, expiresAt]
    );
};

export const findRefreshToken = async (refreshToken: string) => {
    const tokenHash = hashToken(refreshToken);

    const result = await pool.query(
        `SELECT * FROM user_refresh_tokens 
         WHERE token_hash = $1 AND revoked = false`,
        [tokenHash]
    );

    return result.rows[0];
};

export const revokeRefreshToken = async (refreshToken: string) => {
    const tokenHash = hashToken(refreshToken);

    await pool.query(
        `UPDATE user_refresh_tokens 
         SET revoked = true 
         WHERE token_hash = $1`,
        [tokenHash]
    );
};

export const createSession = async (userId: number,refreshTokenHash: string,deviceInfo: string,ip: string,expiresAt: Date) => {
    const result = await pool.query(
        `INSERT INTO user_sessions 
        (user_id, refresh_token_hash, device_info, ip_address, expires_at)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [userId, refreshTokenHash, deviceInfo, ip, expiresAt]
    );

    return result.rows[0];
};

export const findSessionByToken = async (tokenHash: string) => {
    const result = await pool.query(
        `SELECT * FROM user_sessions
         WHERE refresh_token_hash = $1
         AND revoked = false AND expires_at > NOW()`,
        [tokenHash]
    );

    return result.rows[0];
};

export const revokeSession = async (sessionId: string) => {
    await pool.query(
        `UPDATE user_sessions
         SET revoked = true
         WHERE id = $1`,
        [sessionId]
    );
};

export const updateSessionToken = async (sessionId: string,newRefreshTokenHash: string) => {
    await pool.query(
        `UPDATE user_sessions
         SET refresh_token_hash = $1,
             last_used_at = NOW()
         WHERE id = $2`,
        [newRefreshTokenHash, sessionId]
    );
};