# Save Story Email Extension

This feature extends the existing Save Story flow.

It does not replace the current local save system.

## What Happens When A User Clicks Save Story

The app now tries to do these things:

1. Save the story locally, as before.
2. Check Teacher Mode for a saved teacher email address.
3. If email sending is configured, ask the optional local backend email service to create a DOCX file and email it.
4. If email is missing or email sending is not configured, keep local saving working and show a clear message.

## Where The Teacher Email Is Stored

The teacher email is stored in browser local storage on the same computer.

Storage key:

```text
imaginarium.teacherSettings
```

This is not a database. It is just saved in the browser on this device.

The teacher can edit it later in:

```text
Teacher Mode -> Email
```

## Where DOCX Files Are Created

When the optional email server is running, DOCX files are saved here:

```text
Output/Story DOCX
```

## Why Email Needs A Backend

Email passwords and SMTP credentials must not be placed in frontend code.

That is why this project has a small optional backend service in:

```text
server/
```

The frontend sends the story to the local backend. The backend creates the DOCX and sends the email.

## Required Email Configuration

Email sending uses environment variables.

You need:

```text
SMTP_HOST
SMTP_PORT
SMTP_USER
SMTP_PASS
SMTP_FROM
```

Example only:

```powershell
$env:SMTP_HOST="smtp.example.com"
$env:SMTP_PORT="587"
$env:SMTP_USER="teacher@example.com"
$env:SMTP_PASS="your-email-app-password"
$env:SMTP_FROM="teacher@example.com"
```

Do not put real passwords into frontend files.

## Frontend Endpoint Configuration

The frontend only calls the backend email service if this Vite environment variable is set:

```text
VITE_SAVE_STORY_EMAIL_ENDPOINT
```

For the local email server:

```text
VITE_SAVE_STORY_EMAIL_ENDPOINT=http://localhost:8787/api/save-story-email
```

## How To Start The Optional Email Server

Run:

```powershell
npm run email-server
```

If PowerShell says script execution is disabled, use this Windows-friendly version:

```powershell
npm.cmd run email-server
```

This starts:

```text
http://localhost:8787/api/save-story-email
```

## What Happens If Email Is Not Configured

Save Story still works.

The user will see a message like:

```text
Story saved locally. Email sending is not configured yet.
```

This is normal.

## How To Test DOCX Generation

Run:

```powershell
npm run test:docx
```

If PowerShell blocks `npm`, run:

```powershell
npm.cmd run test:docx
```

Expected result:

```text
DOCX test passed
```

Then check:

```text
Output/Story DOCX/test-story.docx
```

## How To Test The Save Story Email Flow

Run:

```powershell
npm run test:save-email-flow
```

If PowerShell blocks `npm`, run:

```powershell
npm.cmd run test:save-email-flow
```

If SMTP is not configured, this is still okay. You should see that:

- a DOCX was generated
- email was skipped safely

## Beginner Summary

The Save Story button still saves locally.

Teacher email is saved in Teacher Mode.

Automatic email only works if the optional backend email server and SMTP settings are configured.

If they are not configured, nothing crashes.
