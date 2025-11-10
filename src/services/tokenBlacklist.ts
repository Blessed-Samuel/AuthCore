import { db } from "../config/database";
import { RowDataPacket } from "mysql2";

export const blacklistToken = async (token: string, expiresAt: Date) => {
    await db.query(
        `INSERT INTO token_blacklist (token, expires_at) VALUES (?, ?)`,
        [token, expiresAt]
    );
};

export const isTokenBlacklisted = async (token: string): Promise<boolean> => {
    const [rows] = await db.query<RowDataPacket[]>(
        `SELECT id FROM token_blacklist WHERE token = ? AND expires_at > NOW()`,
        [token]
    );

    return rows.length > 0;
};
