export const typeDefs = `#graphql
    type User {
        user_id: ID!
        firstname: String!
        lastname: String!
        email: String!
        country: String!
        state: String!
        isVerified: Boolean!
        created_at: String!
        updated_at: String!
    }

    type AuthResponse {
        success: Boolean!
        message: String!
        accessToken: String
        refreshToken: String
        user: User
    }

    type RefreshResponse {
        success: Boolean!
        message: String!
        accessToken: String
    }

    input RegisterInput {
        firstname: String!
        lastname: String!
        email: String!
        password: String!
        country: String!
        state: String!
    }

    input LoginInput {
        email: String!
        password: String!
    }

    input VerifyOTPInput {
        email: String!
        otp_code: String!
    }

    type Query {
        getUser: User
        checkAuth: AuthResponse!
    }

    type Mutation {
        register(input: RegisterInput!): AuthResponse!
        verifyOTP(input: VerifyOTPInput!): AuthResponse!
        resendOTP(email: String!): AuthResponse!
        login(input: LoginInput!): AuthResponse!
        refreshToken(refreshToken: String!): RefreshResponse!
        logout: AuthResponse!

        forgotPassword(email: String!): AuthResponse!
        resetPassword(email: String!, otp_code: String!, new_password: String!): AuthResponse!
        resendPasswordResetOTP(email: String!): AuthResponse!
    }
`;
