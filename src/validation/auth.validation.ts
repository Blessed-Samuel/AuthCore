import { z } from "zod";

export const registerSchema = z.object({
    firstname: z.string().min(2),
    lastname: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    country: z.string().min(2),
    state: z.string().min(2),
});

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8)
});

export const verifyOTPSchema = z.object({
    email: z.string().email(),
    otp_code: z.string().length(6)
});
