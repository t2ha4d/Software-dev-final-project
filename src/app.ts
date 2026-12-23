import express from "express";
import bookRoutes from "./routes/book.routes";
import { notFound } from "./middlewares/notFound";
import { errorHandler } from "./middlewares/errorHandler";
import { requestLogger } from "./middlewares/requestLogger";
import { metricsMiddleware } from "./middlewares/metrics";
import { register } from "./utils/metrics";

const app = express();

// Collect Prometheus metrics for each request
app.use(metricsMiddleware);

// Log each request when it finishes
app.use(requestLogger);

// Parse JSON request bodies into req.body
app.use(express.json());

// All book endpoints start with /books
app.use("/books", bookRoutes);

// Health check: is the server alive?
app.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// Demo only: always fails, to show a real 500 and an error log
app.get("/simulate-error", () => {
  throw new Error("Simulated error for demo");
});

// Prometheus scrapes this endpoint
app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.send(await register.metrics());
});

// Unknown routes -> 404, then the global error handler (must be last)
app.use(notFound);
app.use(errorHandler);

export default app;