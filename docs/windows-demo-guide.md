# Windows Demo Guide

This guide explains the simplest demo deployment for a non-technical Windows user.

## Best Option For This Project

For the first demo, the best option is:

```text
static export with launcher
```

That means the app is built into normal web files, then placed in a separate demo folder with a double-click Windows launcher.

## Why Not Just Double Click index.html?

Opening `index.html` directly is not the most reliable option for this app.

The app uses routes and asset paths that work best when served from a local web address like:

```text
http://127.0.0.1:48931/
```

So the demo launcher starts a tiny local server for you and opens the browser automatically.

## Does The Other Computer Need Node.js?

No.

The demo computer does not need:

- Node.js
- npm
- terminal commands
- programming setup

It only needs normal Windows with PowerShell and a web browser.

## How To Generate The Demo

On your main project computer, open PowerShell in the project folder:

```powershell
cd "C:\Users\administrador\Documents\Mr TeacherDan's Imaginarium Machine"
```

Then run:

```powershell
npm.cmd run demo:windows
```

This creates:

```text
portable-demo/
```

## What To Copy To Another Computer

Copy the whole folder:

```text
portable-demo
```

Do not copy only one file. Keep everything inside the folder together.

## What To Double Click

Inside `portable-demo`, double click:

```text
Start Mr TeacherDan's Imaginarium Machine.bat
```

The app should open automatically in the browser.

## How To Stop It

Usually, closing the browser is enough for a quick demo.

If you want to stop the background demo server, double click:

```text
Stop Demo Server.bat
```

## What Is Inside The Demo Folder

```text
portable-demo/
+-- app/
+-- tools/
+-- Start Mr TeacherDan's Imaginarium Machine.bat
+-- Stop Demo Server.bat
+-- README-DEMO.txt
```

`app/` contains the built game.

`tools/` contains the small local server scripts.

The `.bat` file is what a non-technical user double clicks.

## Beginner Summary

You generate the demo once with:

```powershell
npm.cmd run demo:windows
```

Then give the `portable-demo` folder to someone.

They double click:

```text
Start Mr TeacherDan's Imaginarium Machine.bat
```

No npm. No terminal. No setup.
