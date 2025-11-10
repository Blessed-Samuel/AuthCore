import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";

const dailyRotateTransport = new DailyRotateFile({
    filename: "logs/%DATE%-combined.log",
    datePattern: "YYYY-MM-DD",
    zippedArchive: true,
    maxSize: "20m",
    maxFiles: "14d" // keep 14 days of logs
});

const errorRotateTransport = new DailyRotateFile({
    filename: "logs/%DATE%-error.log",
    level: "error",
    datePattern: "YYYY-MM-DD",
    zippedArchive: true,
    maxSize: "20m",
    maxFiles: "30d"
});

export const logger = winston.createLogger({
    level: "info",
    format: winston.format.combine(
        winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        winston.format.json()
    ),
    transports: [
        dailyRotateTransport,
        errorRotateTransport,
    ],
    exceptionHandlers: [
        new winston.transports.File({ filename: "logs/exceptions.log" })
    ],
    rejectionHandlers: [
        new winston.transports.File({ filename: "logs/rejections.log" })
    ]
});

// Console logging for development
if (process.env.NODE_ENV !== "production") {
    logger.add(
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        })
    );
}
