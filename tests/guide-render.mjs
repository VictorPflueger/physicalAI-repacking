// Runs Vici's own guide test (scripts/check-guide-render.mjs from the pinned ViciDesign) on the page,
// served over http because the app's modules do not run from a file. Prints GUIDE BEHAVIOUR OK.
// Usage: node tests/guide-render.mjs [--require-vici]
import { spawn } from "node:child_process";
import path from "node:path";
import { APP_ROOT, serveStatic, viciDir } from "./lib/harness.mjs";

const vici = viciDir();
if (!vici) {
  console.log(process.argv.includes("--require-vici") ? "FAIL  ViciDesign is not checked out beside the app (or set VICI_DIR)" : "SKIP  ViciDesign is not checked out beside the app");
  process.exit(process.argv.includes("--require-vici") ? 1 : 0);
}
const server = await serveStatic(APP_ROOT, 8871);
// Spawned asynchronously, so this process keeps serving the page while Vici's test drives it.
const child = spawn(process.execPath, [path.join(vici, "scripts", "check-guide-render.mjs"), server.base], { cwd: vici, stdio: "inherit", env: process.env });
const status = await new Promise((resolve) => child.on("close", resolve));
await server.close();
process.exit(status ?? 1);
