import { NextFunction, Request, Response } from "express";
import { httpRequestDuration, httpRequestsTotal } from "../utils/metrics";

// Count every request and time it once it finishes
export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.path === "/metrics") return next(); // do not count /metrics itself
  const end = httpRequestDuration.startTimer();
  res.on("finish", () => {
    // Route pattern (/books/:id), not the raw URL; unknown URLs share one label
    const route = req.route ? ((res.locals.baseUrl ?? "") + req.route.path).replace(/(.)\/$/, "$1") : "unmatched";
    const labels = { method: req.method, route, status: String(res.statusCode) };
    httpRequestsTotal.inc(labels);
    end(labels);
  });
  next();
}
