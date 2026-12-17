#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const distRoot = path.join(projectRoot, "dist");
const demoRoot = path.join(projectRoot, "portable-demo-mac");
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

function startCommand() {
  return `#!/bin/zsh
set -e
DEMO_DIR="$(cd "$(dirname "$0")" && pwd)"

if ! command -v python3 >/dev/null 2>&1; then
  osascript -e 'display dialog "Python 3 is required for this Mac demo launcher. Install Python 3, then try again." buttons {"OK"} default button "OK"'
  exit 1
fi

python3 "$DEMO_DIR/tools/start_demo_server.py" "$DEMO_DIR"
`;
}

function stopCommand() {
  return `#!/bin/zsh
set -e
DEMO_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_FILE="$DEMO_DIR/.demo-server.pid"

if [ -f "$PID_FILE" ]; then
  PID="$(cat "$PID_FILE")"
  if kill -0 "$PID" >/dev/null 2>&1; then
    kill "$PID"
    echo "Stopped the demo server."
  else
    echo "The demo server was not running."
  fi
  rm -f "$PID_FILE" "$DEMO_DIR/.demo-server-port.txt"
else
  echo "No demo server PID file found."
fi

echo "You can close this window."
read -r "?Press Enter to close..."
`;
}

function launcherPython() {
  return `#!/usr/bin/env python3
import http.server
import os
import socket
import socketserver
import subprocess
import sys
import time
from pathlib import Path

demo_root = Path(sys.argv[1]).resolve()
app_root = demo_root / "app"
pid_file = demo_root / ".demo-server.pid"
port_file = demo_root / ".demo-server-port.txt"
log_file = demo_root / "demo-server.log"

def is_running(pid):
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False

if pid_file.exists() and port_file.exists():
    try:
        existing_pid = int(pid_file.read_text().strip())
        existing_port = port_file.read_text().strip()
        if is_running(existing_pid):
            subprocess.Popen(["open", f"http://127.0.0.1:{existing_port}/"])
            sys.exit(0)
    except Exception:
        pass

def find_free_port():
    for port in range(48931, 49000):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            try:
                sock.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    raise RuntimeError("Could not find a free local port.")

server_script = demo_root / "tools" / "serve_app.py"
port = find_free_port()

process = subprocess.Popen(
    [sys.executable, str(server_script), str(app_root), str(port)],
    stdout=open(log_file, "a"),
    stderr=subprocess.STDOUT,
    start_new_session=True,
)

pid_file.write_text(str(process.pid))
port_file.write_text(str(port))

time.sleep(0.8)
subprocess.Popen(["open", f"http://127.0.0.1:{port}/"])
`;
}

function servePython() {
  return `#!/usr/bin/env python3
import functools
import http.server
import socketserver
import sys
from pathlib import Path

app_root = Path(sys.argv[1]).resolve()
port = int(sys.argv[2])

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(app_root), **kwargs)

    def send_head(self):
        path = self.translate_path(self.path)
        requested = Path(path)
        if requested.exists() and requested.is_file():
            return super().send_head()

        self.path = "/index.html"
        return super().send_head()

with socketserver.TCPServer(("127.0.0.1", port), Handler) as httpd:
    httpd.serve_forever()
`;
}

function readme() {
  return `Mr TeacherDan's Imaginarium Machine - Mac Demo

This is the Mac test demo package.

To start:
Double click:

Start Mr TeacherDan's Imaginarium Machine.command

What happens:
1. A small local server starts in the background.
2. Safari or your default browser opens automatically.
3. The game runs from this folder.

Requirement:
The Mac needs Python 3 installed. Many Macs already have it, but not all.

To stop the server:
Double click:

Stop Demo Server.command

Keep the whole folder together. Do not move files out of it.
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

  const startPath = path.join(demoRoot, "Start Mr TeacherDan's Imaginarium Machine.command");
  const stopPath = path.join(demoRoot, "Stop Demo Server.command");
  const launcherPath = path.join(toolsRoot, "start_demo_server.py");
  const serverPath = path.join(toolsRoot, "serve_app.py");

  await fs.writeFile(startPath, startCommand(), "utf8");
  await fs.writeFile(stopPath, stopCommand(), "utf8");
  await fs.writeFile(launcherPath, launcherPython(), "utf8");
  await fs.writeFile(serverPath, servePython(), "utf8");
  await fs.writeFile(path.join(demoRoot, "README-MAC-DEMO.txt"), readme(), "utf8");

  await fs.chmod(startPath, 0o755);
  await fs.chmod(stopPath, 0o755);
  await fs.chmod(launcherPath, 0o755);
  await fs.chmod(serverPath, 0o755);

  console.log(`Mac demo created at: ${demoRoot}`);
  console.log("Double click on Mac: Start Mr TeacherDan's Imaginarium Machine.command");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
