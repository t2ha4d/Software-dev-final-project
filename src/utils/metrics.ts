import client from "prom-client";

// Default Node metrics (memory, CPU, event loop, ...)
client.collectDefaultMetrics();

const labelNames = ["method", "route", "status"];

export const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames,
});

export const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames,
});

export const register = client.register;
