import argon2 from "argon2";
import { v4 as uuidv4 } from "uuid";
import { db } from "../config/database";
import {
    generateAccessToken,
    generateRefreshToken,
    JWTPayload,
    verifyRefreshToken
} from "../utils/jwt";
import { sendOTPEmail, generateOTP } from "../services/email";
import {
    RegisterInput,
    LoginInput,
    VerifyOTPInput,
    Context
} from "../models/model";
import { RowDataPacket } from "mysql2";
import { blacklistToken } from "../services/tokenBlacklist";
import jwt from "jsonwebtoken";
import { logger } from "../utils/logger";

export const resolvers = {
    Query: {
        getUser: async (_: any, __: any, context: Context) => {
            if (!context.user) throw new Error("Not authenticated");

            const [rows] = await db.query<RowDataPacket[]>(
                `SELECT user_id, firstname, lastname, email, country, state, 
                 isVerified, created_at, updated_at 
                 FROM users WHERE user_id = ?`,
                [context.user.user_id]
            );

            if (rows.length === 0) throw new Error("User not found");
            return rows[0];
        },

        checkAuth: async (_: any, __: any, context: Context) => {
            if (!context.user) {
                return { success: false, message: "Not authenticated" };
            }

            return { success: true, message: "Authenticated", user: context.user };
        }
    },

    Mutation: {
        register: async (_: any, { input }: { input: RegisterInput }) => {
            const { firstname, lastname, email, password, country, state } = input;

            const normalizedEmail = email.trim().toLowerCase();
            logger.info(`New user registered: ${normalizedEmail}`);

            const [existing] = await db.query<RowDataPacket[]>(
                "SELECT user_id FROM users WHERE email = ?",
                [normalizedEmail]
            );
            if (existing.length > 0) throw new Error("User with this email already exists");

            const hashedPassword = await argon2.hash(password, {
                type: argon2.argon2id,
                memoryCost: 2 ** 16,
                parallelism: 1
            });

            const userId = uuidv4();

            await db.query(
                `INSERT INTO users (user_id, firstname, lastname, email, password, country, state) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [userId, firstname, lastname, normalizedEmail, hashedPassword, country, state]
            );

            const otp = generateOTP();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

            await db.query(
                `INSERT INTO otp_verification (user_id, otp_code, expires_at) 
                 VALUES (?, ?, ?)`,
                [userId, otp, expiresAt]
            );

            await sendOTPEmail(normalizedEmail, otp, firstname);
            console.log(`OTP sent to ${normalizedEmail}, OTP is ${otp}`);
            logger.info(`OTP sent to ${normalizedEmail}`);

            return {
                success: true,
                message: "Registration successful. Please check your email for OTP verification code.",
                user: {
                    user_id: userId,
                    email: normalizedEmail,
                    firstname: firstname || "",
                    lastname: lastname || "",
                    country: country || "",
                    state: state || "",
                    isVerified: false
                },
            };
        },

        verifyOTP: async (_: any, { input }: { input: VerifyOTPInput }) => {
            const { email, otp_code } = input;
            const normalizedEmail = email.toLowerCase();

            const [users] = await db.query<RowDataPacket[]>(
                "SELECT * FROM users WHERE email = ?",
                [normalizedEmail]
            );
            if (users.length === 0) throw new Error("User not found");

            const user = users[0];
            if (user.isVerified) throw new Error("Email already verified");

            const [otps] = await db.query<RowDataPacket[]>(
                `SELECT * FROM otp_verification 
                 WHERE user_id = ? AND otp_code = ? AND isVerified = FALSE 
                 ORDER BY created_at DESC LIMIT 1`,
                [user.user_id, otp_code]
            );

            if (otps.length === 0) throw new Error("Invalid OTP code");

            const otpRecord = otps[0];
            if (new Date() > new Date(otpRecord.expires_at))
                throw new Error("OTP has expired");

            await db.query(
                "UPDATE users SET isVerified = TRUE WHERE user_id = ?",
                [user.user_id]
            );
            await db.query(
                "UPDATE otp_verification SET isVerified = TRUE WHERE id = ?",
                [otpRecord.id]
            );

            logger.info(`Email verified: ${user.email}`);

            const accessToken = generateAccessToken({
                user_id: user.user_id,
                email: user.email
            });
            const refreshToken = generateRefreshToken({
                user_id: user.user_id,
                email: user.email
            });

            return {
                success: true,
                message: "Email verified successfully. You can now login.",
                accessToken,
                refreshToken,
                user: {
                    user_id: user.user_id,
                    firstname: user.firstname,
                    lastname: user.lastname,
                    email: user.email,
                    country: user.country,
                    state: user.state,
                    isVerified: true
                }
            };
        },

        resendOTP: async (_: any, { email }: { email: string }) => {
            const normalizedEmail = email.toLowerCase();

            const [users] = await db.query<RowDataPacket[]>(
                "SELECT user_id, firstname, isVerified FROM users WHERE email = ?",
                [normalizedEmail]
            );
            if (users.length === 0) throw new Error("User not found");

            const user = users[0];
            if (user.isVerified) throw new Error("Email already verified");

            const otp = generateOTP();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

            await db.query(
                `INSERT INTO otp_verification (user_id, otp_code, expires_at)
                 VALUES (?, ?, ?)`,
                [user.user_id, otp, expiresAt]
            );

            await sendOTPEmail(normalizedEmail, otp, user.firstname);
            console.log(`OTP resentsent to ${normalizedEmail}, OTP is ${otp}`);
            logger.info(`OTP resentsent to ${normalizedEmail}`);

            return { success: true, message: "New OTP has been sent to your email." };
        },

        login: async (
            _: any,
            { input }: { input: LoginInput },
            context: { req: any }
        ) => {
            const { email, password } = input;
            const normalizedEmail = email.toLowerCase();

            const [users] = await db.query<RowDataPacket[]>(
                "SELECT * FROM users WHERE email = ?",
                [normalizedEmail]
            );
            if (users.length === 0) throw new Error("Invalid credentials");

            const user = users[0];
            if (!user.isVerified) {
                // Send OTP again
                const otp = generateOTP();
                const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

                await db.query(
                    `INSERT INTO otp_verification (user_id, otp_code, expires_at)
                     VALUES (?, ?, ?)`,
                    [user.user_id, otp, expiresAt]
                );

                await sendOTPEmail(normalizedEmail, otp, user.firstname);

                return {
                    success: false,
                    message: "An OTP has been sent to your email. Please verify your email.",
                    user: {
                        user_id: user.user_id,
                        email: user.email,
                        firstname: user.firstname,
                        lastname: user.lastname,
                        country: user.country,
                        state: user.state,
                        isVerified: false
                    }
                };
            }

            const isValid = await argon2.verify(user.password, password);
            if (!isValid) throw new Error("Invalid credentials");

            const accessToken = generateAccessToken({
                user_id: user.user_id,
                email: user.email
            });
            const refreshToken = generateRefreshToken({
                user_id: user.user_id,
                email: user.email
            });

            await db.query(
                `INSERT INTO user_sessions (user_id, device, ip, refresh_token)
                 VALUES (?, ?, ?, ?)`,
                [
                    user.user_id,
                    context.req.headers["user-agent"] || "unknown",
                    context.req.ip || "unknown",
                    refreshToken
                ]
            );

            logger.info(`Login successful for ${user.email}`);

            return {
                success: true,
                message: "Login successful",
                accessToken,
                refreshToken,
                user: {
                    user_id: user.user_id,
                    firstname: user.firstname,
                    lastname: user.lastname,
                    email: user.email,
                    country: user.country,
                    state: user.state,
                    isVerified: user.isVerified
                }
            };
        },

        refreshToken: async (_: any, { refreshToken }: { refreshToken: string }) => {
            const payload = await verifyRefreshToken(refreshToken);

            const [rows] = await db.query<RowDataPacket[]>(
                "SELECT id FROM token_blacklist WHERE token = ? AND expires_at > NOW()",
                [refreshToken]
            );

            if (rows.length > 0) {
                logger.warn(`Token reuse detected for user: ${payload.email}`);
                throw new Error("Token reuse detected");
            }

            const newAccess = generateAccessToken({
                user_id: payload.user_id,
                email: payload.email
            });

            const newRefresh = generateRefreshToken({
                user_id: payload.user_id,
                email: payload.email
            });

            const decoded = jwt.decode(refreshToken) as JWTPayload & { exp: number };
            await blacklistToken(refreshToken, new Date(decoded.exp * 1000));

            return {
                success: true,
                message: "Token refreshed successfully",
                accessToken: newAccess,
                refreshToken: newRefresh
            };
        },

        logout: async (_: any, __: any, context: Context) => {
            const token = context.refreshToken;
            if (!token) throw new Error("No refresh token provided");

            const decoded = jwt.decode(token) as JWTPayload & { exp: number };
            await blacklistToken(token, new Date(decoded.exp * 1000));

            await db.query(
                "DELETE FROM user_sessions WHERE refresh_token = ?",
                [token]
            );

            logger.info(`User logged out: ${context.user?.email}`);

            return { success: true, message: "Logged out successfully" };
        },

        forgotPassword: async (_: any, { email }: { email: string }) => {
            const normalizedEmail = email.toLowerCase();

            const [users] = await db.query<RowDataPacket[]>(
                "SELECT user_id, firstname, isVerified FROM users WHERE email = ?",
                [normalizedEmail]
            );
            if (users.length === 0) throw new Error("User not found");

            const user = users[0];
            if (!user.isVerified) throw new Error("Email not verified");

            const otp = generateOTP();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

            await db.query(
                `INSERT INTO otp_verification (user_id, otp_code, expires_at)
                 VALUES (?, ?, ?)`,
                [user.user_id, otp, expiresAt]
            );

            await sendOTPEmail(normalizedEmail, otp, user.firstname);
            console.log(`OTP sent to ${normalizedEmail}, OTP is ${otp}`);
            logger.info(`Password reset OTP sent to ${normalizedEmail}`);

            return {
                success: true,
                message: "Password reset OTP has been sent to your email."
            };
        },

        resetPassword: async (
            _: any,
            { email, otp_code, new_password }: { email: string; otp_code: string; new_password: string }
        ) => {
            if (!new_password) {
                throw new Error("Password is required");
            }

            const normalizedEmail = email.toLowerCase();

            // Validate password
            if (new_password.length < 8) {
                throw new Error("Password must be at least 8 characters long");
            }

            const [users] = await db.query<RowDataPacket[]>(
                "SELECT user_id FROM users WHERE email = ?",
                [normalizedEmail]
            );
            if (users.length === 0) throw new Error("User not found");

            const user = users[0];

            const [otps] = await db.query<RowDataPacket[]>(
                `SELECT * FROM otp_verification 
         WHERE user_id = ? AND otp_code = ? AND isVerified = FALSE 
         ORDER BY created_at DESC LIMIT 1`,
                [user.user_id, otp_code]
            );
            if (otps.length === 0) throw new Error("Invalid or expired OTP");

            const otpRecord = otps[0];

            if (new Date() > new Date(otpRecord.expires_at))
                throw new Error("OTP has expired");

            const hashed = await argon2.hash(new_password, {
                type: argon2.argon2id
            });

            await db.query(
                "UPDATE users SET password = ? WHERE user_id = ?",
                [hashed, user.user_id]
            );

            await db.query(
                "UPDATE otp_verification SET isVerified = TRUE WHERE id = ?",
                [otpRecord.id]
            );

            logger.info(`Password reset successful for ${normalizedEmail}`);

            return { success: true, message: "Password reset successful. proceed to login with your new password." };
        },

        resendPasswordResetOTP: async (_: any, {email}: {email: string}) => {
            const normalizedEmail = email.toLowerCase();

            const [users] = await db.query<RowDataPacket[]>("SELECT * FROM users WHERE email = ?", [normalizedEmail]);
            if (users.length === 0) throw new Error("User not found");

            const user = users[0];

            // for password reset, user must be verified
            if (!user.isVerified) throw new Error("Email not verified. Please verify your email first.");
            const otp = generateOTP();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

            await db.query('INSERT INTO otp_verification (user_id, otp_code, expires_at ) VALUES (?, ?, ?)', [user.user_id, otp, expiresAt]);

            await sendOTPEmail(normalizedEmail, otp, user.firstname);
            console.log(`Password reset OTP resent to ${normalizedEmail}, OTP is ${otp}`);
            logger.info(`Password reset OTP resent to ${normalizedEmail}`);
            
            return { success: true, message: "Password reset OTP has been resent to your email." };
        }
    },
};
