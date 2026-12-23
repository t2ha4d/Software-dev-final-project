import { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger";

// Log every request once it has finished
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  res.on("finish", () => {
    const status = res.statusCode;
    const level = status >= 500 ? "error" : status >= 400 ? "warn" : "info";
    logger[level]("request", {
      method: req.method,
      path: req.originalUrl.split("?")[0],
      status,
      durationMs: Date.now() - start,
    });
  });
  next();
}
