#!/usr/bin/env node

import http from "node:http";
import { processSaveStoryEmailRequest } from "./saveStoryEmailHandler.mjs";

const port = Number(process.env.SAVE_STORY_EMAIL_PORT || 8787);

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": process.env.SAVE_STORY_ALLOWED_ORIGIN || "http://localhost:5173",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end(JSON.stringify(body, null, 2));
}

async function readJsonBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

const server = http.createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    sendJson(response, 204, {});
    return;
  }

  if (request.method !== "POST" || request.url !== "/api/save-story-email") {
    sendJson(response, 404, { message: "Use POST /api/save-story-email" });
    return;
  }

  try {
    const payload = await readJsonBody(request);
    const result = await processSaveStoryEmailRequest(payload);
    sendJson(response, result.statusCode, result.body);
  } catch (error) {
    sendJson(response, 500, {
      docxGenerated: false,
      emailStatus: "failed",
      message: error instanceof Error ? error.message : "Email service failed.",
    });
  }
});

server.listen(port, () => {
  console.log(`Save Story email server listening on http://localhost:${port}/api/save-story-email`);
  console.log("If SMTP is not configured, DOCX generation still works and email is skipped safely.");
});
