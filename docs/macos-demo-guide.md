# macOS Demo Guide

The Windows `portable-demo` folder is not macOS-specific.

For Mac, use the separate folder:

```text
portable-demo-mac
```

## Best Mac Option

For a quick first Mac test, the best option is:

```text
static export with a .command launcher
```

This is not a true `.app` bundle yet. It is a simple Mac-friendly demo folder.

## Requirement

The Mac needs Python 3 installed.

Many Macs have Python 3, but not all. If the launcher says Python 3 is missing, install Python 3 and try again.

## Generate The Mac Demo

On your main project computer, run:

```powershell
cd "C:\Users\administrador\Documents\Mr TeacherDan's Imaginarium Machine"
npm.cmd run demo:mac
```

This creates:

```text
portable-demo-mac/
```

## What To Copy To The Mac

Copy the whole folder:

```text
portable-demo-mac
```

Keep all files inside it together.

## What To Double Click On The Mac

Double click:

```text
Start Mr TeacherDan's Imaginarium Machine.command
```

The browser should open automatically.

## How To Stop It

Double click:

```text
Stop Demo Server.command
```

## If macOS Blocks The File

If macOS warns that the file cannot be opened, right-click the `.command` file and choose:

```text
Open
```

Then confirm that you want to open it.

## Beginner Summary

The Mac demo is:

```text
double click -> browser opens -> game works
```

It does not require npm or Node.js on the Mac.

It may require Python 3.
