export interface JwtPayload {
    userId: number;
    email?: string;
    role?: string;   // 🔥 FIX (optional banaya)
    sessionId: string;
}