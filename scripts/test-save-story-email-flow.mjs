#!/usr/bin/env node

import { processSaveStoryEmailRequest } from "../server/saveStoryEmailHandler.mjs";

const result = await processSaveStoryEmailRequest({
  teacherEmail: process.env.TEST_TEACHER_EMAIL || "",
  storyText: "This is a test story for the Save Story email flow.",
  session: {
    id: "test-session",
    modeId: "solo",
    title: "Test Save Story Email Flow",
    notes: "This is a test story for the Save Story email flow.",
    storyText: "This is a test story for the Save Story email flow.",
  },
});

console.log(JSON.stringify(result.body, null, 2));

if (!result.body.docxGenerated) {
  process.exitCode = 1;
}
