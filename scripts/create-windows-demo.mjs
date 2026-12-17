#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const distRoot = path.join(projectRoot, "dist");
const demoRoot = path.join(projectRoot, "portable-demo");
const appRoot = path.join(demoRoot, "app");
const toolsRoot = path.join(demoRoot, "tools");

async function pathExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function copyFolder(source, target) {
  await fs.mkdir(target, { recursive: true });
  const entries = await fs.readdir(source, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = path.join(source, entry.name);
    const targetPath = path.join(target, entry.name);

    if (entry.isDirectory()) {
      await copyFolder(sourcePath, targetPath);
    } else if (entry.isFile()) {
      await fs.copyFile(sourcePath, targetPath);
    }
  }
}

function startBat() {
  return `@echo off
setlocal
set "DEMO_DIR=%~dp0"
start "" powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%DEMO_DIR%tools\\demo-server.ps1"
exit /b
`;
}

function stopBat() {
  return `@echo off
setlocal
set "DEMO_DIR=%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%DEMO_DIR%tools\\stop-demo-server.ps1"
pause
`;
}

function serverPs1() {
  return String.raw`$ErrorActionPreference = "Stop"

$DemoRoot = Split-Path -Parent $PSScriptRoot
$AppRoot = Join-Path $DemoRoot "app"
$PidFile = Join-Path $DemoRoot ".demo-server.pid"
$PortFile = Join-Path $DemoRoot ".demo-server-port.txt"

function Test-ProcessAlive($ProcessId) {
  try {
    return $null -ne (Get-Process -Id $ProcessId -ErrorAction Stop)
  } catch {
    return $false
  }
}

if ((Test-Path $PidFile) -and (Test-Path $PortFile)) {
  $ExistingPid = Get-Content $PidFile -ErrorAction SilentlyContinue
  $ExistingPort = Get-Content $PortFile -ErrorAction SilentlyContinue

  if ($ExistingPid -and (Test-ProcessAlive ([int]$ExistingPid)) -and $ExistingPort) {
    Start-Process "http://127.0.0.1:$ExistingPort/"
    exit 0
  }
}

function Get-FreePort {
  foreach ($Port in 48931..48999) {
    try {
      $Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
      $Listener.Start()
      $Listener.Stop()
      return $Port
    } catch {}
  }

  throw "Could not find a free local port."
}

function Get-ContentType($Path) {
  $Extension = [System.IO.Path]::GetExtension($Path).ToLowerInvariant()

  switch ($Extension) {
    ".html" { return "text/html; charset=utf-8" }
    ".js"   { return "text/javascript; charset=utf-8" }
    ".css"  { return "text/css; charset=utf-8" }
    ".json" { return "application/json; charset=utf-8" }
    ".png"  { return "image/png" }
    ".jpg"  { return "image/jpeg" }
    ".jpeg" { return "image/jpeg" }
    ".webp" { return "image/webp" }
    ".svg"  { return "image/svg+xml" }
    ".ico"  { return "image/x-icon" }
    ".woff" { return "font/woff" }
    ".woff2" { return "font/woff2" }
    default { return "application/octet-stream" }
  }
}

function Resolve-SafePath($RequestPath) {
  $CleanPath = [System.Uri]::UnescapeDataString($RequestPath.Split("?")[0])
  $CleanPath = $CleanPath.TrimStart("/")

  if ([string]::IsNullOrWhiteSpace($CleanPath)) {
    $CleanPath = "index.html"
  }

  $Candidate = Join-Path $AppRoot $CleanPath
  $FullCandidate = [System.IO.Path]::GetFullPath($Candidate)
  $FullAppRoot = [System.IO.Path]::GetFullPath($AppRoot)

  if (-not $FullCandidate.StartsWith($FullAppRoot)) {
    return Join-Path $AppRoot "index.html"
  }

  if (Test-Path $FullCandidate -PathType Leaf) {
    return $FullCandidate
  }

  return Join-Path $AppRoot "index.html"
}

$Port = Get-FreePort
$Prefix = "http://127.0.0.1:$Port/"
$Http = [System.Net.HttpListener]::new()
$Http.Prefixes.Add($Prefix)
$Http.Start()

Set-Content -Path $PidFile -Value $PID
Set-Content -Path $PortFile -Value $Port

Start-Process $Prefix

try {
  while ($Http.IsListening) {
    $Context = $Http.GetContext()
    $Response = $Context.Response
    $FilePath = Resolve-SafePath $Context.Request.RawUrl

    try {
      $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
      $Response.ContentType = Get-ContentType $FilePath
      $Response.ContentLength64 = $Bytes.Length
      $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
      $Response.StatusCode = 200
    } catch {
      $Message = [System.Text.Encoding]::UTF8.GetBytes("Demo file could not be served.")
      $Response.StatusCode = 500
      $Response.ContentType = "text/plain; charset=utf-8"
      $Response.OutputStream.Write($Message, 0, $Message.Length)
    } finally {
      $Response.OutputStream.Close()
    }
  }
} finally {
  $Http.Stop()
}
`;
}

function stopServerPs1() {
  return String.raw`$DemoRoot = Split-Path -Parent $PSScriptRoot
$PidFile = Join-Path $DemoRoot ".demo-server.pid"
$PortFile = Join-Path $DemoRoot ".demo-server-port.txt"

if (Test-Path $PidFile) {
  $ProcessId = Get-Content $PidFile -ErrorAction SilentlyContinue
  if ($ProcessId) {
    try {
      Stop-Process -Id ([int]$ProcessId) -ErrorAction Stop
      Write-Host "Stopped the demo server."
    } catch {
      Write-Host "The demo server was not running."
    }
  }
  Remove-Item $PidFile -ErrorAction SilentlyContinue
}

if (Test-Path $PortFile) {
  Remove-Item $PortFile -ErrorAction SilentlyContinue
}

Write-Host "You can close this window."
`;
}

function demoReadme() {
  return `# Mr TeacherDan's Imaginarium Machine - Windows Demo

This folder is the demo package.

To start the app, double click:

Start Mr TeacherDan's Imaginarium Machine.bat

What happens:

1. A tiny local Windows server starts in the background.
2. Your browser opens automatically.
3. The game runs from this folder.

The target computer does not need Node.js, npm, or terminal commands.

To stop the background demo server, double click:

Stop Demo Server.bat

Do not move files out of this folder. Keep the app, tools, and launcher files together.
`;
}

async function main() {
  if (!(await pathExists(path.join(distRoot, "index.html")))) {
    throw new Error("dist/index.html was not found. Run npm.cmd run build first.");
  }

  await fs.rm(demoRoot, { recursive: true, force: true });
  await fs.mkdir(appRoot, { recursive: true });
  await fs.mkdir(toolsRoot, { recursive: true });

  await copyFolder(distRoot, appRoot);
  await fs.writeFile(path.join(demoRoot, "Start Mr TeacherDan's Imaginarium Machine.bat"), startBat(), "utf8");
  await fs.writeFile(path.join(demoRoot, "Stop Demo Server.bat"), stopBat(), "utf8");
  await fs.writeFile(path.join(demoRoot, "README-DEMO.txt"), demoReadme(), "utf8");
  await fs.writeFile(path.join(toolsRoot, "demo-server.ps1"), serverPs1(), "utf8");
  await fs.writeFile(path.join(toolsRoot, "stop-demo-server.ps1"), stopServerPs1(), "utf8");

  console.log(`Windows demo created at: ${demoRoot}`);
  console.log("Double click: Start Mr TeacherDan's Imaginarium Machine.bat");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
