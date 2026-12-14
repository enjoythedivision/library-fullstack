import { spawn } from "node:child_process";

// Schema migrations use Neon's direct connection, not its transaction pooler.
if (process.argv[2] === "ef" && process.env.DATABASE_URL_UNPOOLED) {
  process.env.DATABASE_URL = process.env.DATABASE_URL_UNPOOLED;
}

const child = spawn("dotnet", process.argv.slice(2), { stdio: "inherit" });
child.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
