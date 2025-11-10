# AuthCore - Complete Authentication System

## 📁 Project Structure

```
authcore/
├── src/
│   ├── index.ts                 # Main server file
│   ├── config.ts                # Environment configuration
│   ├── database.ts                    # Database connection
│   ├── types.ts                 # TypeScript interfaces
│   ├── schema.ts                # GraphQL schema
│   ├── resolvers.ts             # GraphQL resolvers
│   ├── middleware/
│   │   └── auth.ts              # Authentication middleware
│   └── utils/
│       ├── jwt.ts               # JWT utilities
│       └── email.ts             # Email utilities
├── .env                         # Environment variables
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Your `.env` file is already configured. Make sure your MySQL database is running.

### 3. Run the Development Server

```bash
npm run dev
```

The server will start at `http://localhost:4000/graphql`

### 4. Build for Production

```bash
npm run build
npm start
```

## 🔐 Authentication Flow

### 1. **Registration**
- User registers with email, password, and profile info
- System generates 6-digit OTP
- OTP is sent to user's email
- OTP expires in 10 minutes

### 2. **Email Verification**
- User submits OTP code
- System verifies OTP validity and expiration
- User account is marked as verified
- Access and refresh tokens are generated

### 3. **Login**
- User provides email and password
- System validates credentials
- Returns access token (15 min expiry) and refresh token (7 days)

### 4. **Token Refresh**
- When access token expires, use refresh token
- System generates new access token
- Refresh token remains valid

### 5. **Protected Routes**
- Include access token in Authorization header
- Format: `Bearer <access-token>`

## 📝 API Usage Examples

### Testing with GraphQL Playground

Visit `http://localhost:4000/graphql` in your browser to access the GraphQL playground.

### Using with HTTP Headers

For protected queries/mutations, add this header:

```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## 🔑 Key Features

✅ Complete user registration with email verification
✅ OTP-based email verification (10-minute expiry)
✅ Secure password hashing with bcrypt
✅ JWT-based authentication (access + refresh tokens)
✅ Protected GraphQL queries/mutations
✅ Beautiful HTML email templates
✅ TypeScript for type safety
✅ MySQL database with proper relationships
✅ Token refresh mechanism
✅ Input validation

## 🛡️ Security Features

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens with short expiration times
- Email verification required before login
- Secure OTP generation
- SQL injection protection via prepared statements
- CORS configuration for specific origins

## 📧 Email Configuration

The system uses Gmail SMTP. Make sure to:
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password
3. Use the App Password in your `.env` file

## 🧪 Testing the API

1. **Register a new user**
2. **Check your email for OTP**
3. **Verify OTP to activate account**
4. **Login with credentials**
5. **Use access token for protected routes**
6. **Refresh token when access token expires**

## 📊 Database Schema

### Users Table
- `user_id` (VARCHAR, Primary Key, UUID)
- `fullname`, `lastname`, `email`, `password`
- `country`, `state`
- `isVerified` (Boolean, default: false)
- `created_at`, `updated_at`

### OTP Verification Table
- `id` (Auto-increment Primary Key)
- `user_id` (Foreign Key → users)
- `otp_code` (6-digit code)
- `expires_at` (Datetime)
- `isVerified` (Boolean)
- `created_at`

## 🔄 Token Lifecycle

**Access Token:**
- Expiry: 15 minutes
- Used for: All authenticated requests
- Stored: Client-side (memory/localStorage)

**Refresh Token:**
- Expiry: 7 days
- Used for: Getting new access tokens
- Stored: Client-side (httpOnly cookie recommended)

## 🚨 Error Handling

The API returns descriptive error messages:
- Invalid email format
- Password too short
- User already exists
- Invalid credentials
- OTP expired
- Email not verified
- Invalid/expired tokens

## 🌐 CORS Configuration

Update allowed origins in `src/index.ts`:

```typescript
cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
})
```

## 📦 Production Deployment

1. Set strong JWT secrets in production
2. Use environment variables for all sensitive data
3. Enable HTTPS
4. Configure proper CORS origins
5. Set up database backups
6. Monitor email delivery
7. Implement rate limiting
8. Add logging and monitoring

## 🎯 Next Steps

Consider adding:
- Password reset functionality
- Account deletion
- User profile updates
- Role-based access control
- Rate limiting
- Logging system
- Unit tests
- API documentation
- Social authentication
- Two-factor authentication

---

**Built with:** TypeScript, GraphQL, Express, Apollo Server, MySQL, JWT, Nodemailer