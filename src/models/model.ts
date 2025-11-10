export interface User {
    user_id: string;
    firstname: string;
    lastname: string;
    email: string;
    password: string;
    country: string;
    state: string;
    isVerified: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface OTPVerification {
    id: number;
    user_id: string;
    otp_code: string;
    expires_at: Date;
    isVerified: boolean;
    created_at: Date;
}

export interface RegisterInput {
    firstname: string;
    lastname: string;
    email: string;
    password: string;
    country: string;
    state: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface VerifyOTPInput {
    email: string;
    otp_code: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    accessToken?: string;
    refreshToken?: string;
    user?: Partial<User>;
}

export interface Context {
    user?: {
        user_id: string;
        email: string;
    };
    refreshToken?: string;
}
