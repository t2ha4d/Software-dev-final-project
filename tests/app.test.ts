import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import app from "../src/app";

let server: Server;
let base: string;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
  server.closeAllConnections();
});

test("GET /health returns 200", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
  assert.equal(typeof body.uptime, "number");
});

test("GET /books returns 200", async () => {
  const res = await fetch(`${base}/books`);
  assert.equal(res.status, 200);
});

test("GET /books/99 returns 404", async () => {
  const res = await fetch(`${base}/books/99`);
  assert.equal(res.status, 404);
});

test("POST /books with empty body returns 400", async () => {
  const res = await fetch(`${base}/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(res.status, 400);
});

test("GET /metrics returns 200 with http_requests_total", async () => {
  await fetch(`${base}/books`); // make sure at least one request is counted
  const res = await fetch(`${base}/metrics`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /http_requests_total/);
});

test("GET /simulate-error returns 500", async () => {
  const res = await fetch(`${base}/simulate-error`);
  assert.equal(res.status, 500);
});
