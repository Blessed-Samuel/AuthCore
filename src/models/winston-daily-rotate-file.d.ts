declare module "winston-daily-rotate-file" {
    import TransportStream from "winston-transport";

    interface DailyRotateFileTransportOptions extends TransportStream.TransportStreamOptions {
        filename: string;
        datePattern?: string;
        zippedArchive?: boolean;
        maxSize?: string | number;
        maxFiles?: string | number;
        level?: string;
    }

    class DailyRotateFile extends TransportStream {
        constructor(options?: DailyRotateFileTransportOptions);
    }

    export = DailyRotateFile;
}
