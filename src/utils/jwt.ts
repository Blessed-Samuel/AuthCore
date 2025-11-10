import jwt from "jsonwebtoken";

export interface JWTPayload {
    user_id: string;
    email: string;
}

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

export const generateAccessToken = (payload: JWTPayload) =>
    jwt.sign(payload, ACCESS_SECRET, { expiresIn: "1h" });

export const generateRefreshToken = (payload: JWTPayload) =>
    jwt.sign(payload, REFRESH_SECRET, { expiresIn: "7d" });

export const verifyAccessToken = (token: string): JWTPayload =>
    jwt.verify(token, ACCESS_SECRET) as JWTPayload;

export const verifyRefreshToken = (token: string): JWTPayload =>
    jwt.verify(token, REFRESH_SECRET) as JWTPayload;
