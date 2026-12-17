#!/usr/bin/env node

import path from "node:path";
import { writeStoryDocx } from "../server/docxGenerator.mjs";

const outputPath = path.join(process.cwd(), "Output", "Story DOCX", "test-story.docx");

await writeStoryDocx(outputPath, {
  title: "Test Story",
  date: new Date().toLocaleDateString(),
  mode: "solo",
  storyText: "This is a test story.\nIf this file opens in Word, DOCX generation works.",
});

console.log(`DOCX test passed: ${outputPath}`);
