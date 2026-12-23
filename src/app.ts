import express from "express";
import bookRoutes from "./routes/book.routes";
import { notFound } from "./middlewares/notFound";
import { errorHandler } from "./middlewares/errorHandler";
import { requestLogger } from "./middlewares/requestLogger";

const app = express();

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

// Unknown routes -> 404, then the global error handler (must be last)
app.use(notFound);
app.use(errorHandler);

export default app;