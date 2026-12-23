type Level = "info" | "warn" | "error";

// Print one JSON line per log entry (no library needed)
function log(level: Level, message: string, extra: Record<string, unknown> = {}) {
  const entry = {
    time: new Date().toISOString(),
    level,
    message,
    student: process.env.STUDENT_ID || "20222022742",
    ...extra,
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else console.log(line);
}

export const logger = {
  info: (message: string, extra?: Record<string, unknown>) => log("info", message, extra),
  warn: (message: string, extra?: Record<string, unknown>) => log("warn", message, extra),
  error: (message: string, extra?: Record<string, unknown>) => log("error", message, extra),
};
