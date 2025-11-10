import { Request } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { isTokenBlacklisted } from "../services/tokenBlacklist";
import { Context } from "../models/model";

export const getAuthContext = async ({ req }: { req: Request }): Promise<Context> => {
    let authHeader = req.headers.authorization || "";
    const refreshToken = req.headers["x-refresh-token"] as string | undefined;

    // Remove any surrounding quotes that might have been added
    authHeader = authHeader.replace(/^["']|["']$/g, '').trim();

    let user = undefined;

    if (!authHeader) {
        return { refreshToken };
    }

    // Extract token - handle both "Bearer token" and just "token" formats
    let token = "";

    if (authHeader.startsWith("Bearer ") || authHeader.startsWith("bearer ")) {
        token = authHeader.substring(7).trim();
    } else {
        token = authHeader.trim();
    }

    try {
        // Check blacklist
        const blacklisted = await isTokenBlacklisted(token);
        if (blacklisted) {
            return { refreshToken };
        }

        // Verify token
        const payload = verifyAccessToken(token);

        user = {
            user_id: payload.user_id,
            email: payload.email
        };
    } catch (error) {
        // Token invalid or expired
        user = undefined;
    }

    return {
        user,
        refreshToken
    };
};
