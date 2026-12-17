import path from "node:path";
import { createStoryDocxBuffer, writeStoryDocx } from "./docxGenerator.mjs";
import { sendDocxEmail } from "./emailSender.mjs";

function safeFilePart(value) {
  return String(value || "story")
    .replace(/[^a-z0-9-_ ]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60) || "story";
}

function formatDateForStory(date = new Date()) {
  return date.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export async function processSaveStoryEmailRequest(payload, options = {}) {
  const session = payload?.session;
  const teacherEmail = String(payload?.teacherEmail || "").trim();
  const storyText = String(payload?.storyText || session?.storyText || session?.notes || "");

  if (!session) {
    return {
      statusCode: 400,
      body: {
        docxGenerated: false,
        emailStatus: "failed",
        message: "No story session was received by the email service.",
      },
    };
  }

  const title = session.title || "Untitled Imaginarium Story";
  const studentName = String(session.studentName || "").trim();
  const date = formatDateForStory();
  const mode = String(session.modeId || "unknown").replaceAll("_", " ");
  const filename = `${safeFilePart(title)}-${safeFilePart(session.id)}.docx`;
  const outputDir = options.outputDir || path.join(process.cwd(), "Output", "Story DOCX");
  const outputPath = path.join(outputDir, filename);

  const story = {
    title,
    studentName,
    date,
    mode,
    storyText,
  };

  const docxBuffer = createStoryDocxBuffer(story);
  await writeStoryDocx(outputPath, story);

  const emailResult = await sendDocxEmail({
    teacherEmail,
    docxBuffer,
    filename,
    subject: `Saved story: ${title}`,
    text: `Attached is the saved story "${title}"${studentName ? ` by ${studentName}` : ""} from Mr TeacherDan's Imaginarium Machine.`,
  });

  return {
    statusCode: emailResult.emailStatus === "failed" ? 500 : 200,
    body: {
      docxGenerated: true,
      docxPath: outputPath,
      emailStatus: emailResult.emailStatus,
      message: emailResult.message,
    },
  };
}
