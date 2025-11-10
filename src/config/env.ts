export const ENV = {
    PORT: process.env.PORT || 4000,

    DB_PORT: process.env.DB_PORT,
    DB_HOST: process.env.DB_HOST,
    DB_USER: process.env.DB_USER,
    DB_PASSWORD: process.env.DB_PASSWORD,
    DB_NAME: process.env.DB_NAME,

    JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "supersecretaccess",
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "supersecretrefresh",

    SMTP_USER: process.env.SMTP_USER || "samuelalisigwe22@gmail.com",
    SMTP_PASS: process.env.SMTP_PASS || "uadp fzye zhpe fhvw",
    SMTP_PORT: process.env.SMTP_PORT || "587",
    SMTP_HOST: process.env.SMTP_HOST || "smtp.gmail.com",
};
