import "dotenv/config";
import { spawnSync } from "node:child_process";

const databaseUrl = process.env.TEST_DATABASE_URL;
if (!databaseUrl || !databaseUrl.includes("concert_finder_test")) {
  throw new Error("TEST_DATABASE_URL must point to the dedicated concert_finder_test database.");
}

const env = { ...process.env, DATABASE_URL: databaseUrl };
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

for (const args of [
  ["exec", "prisma", "migrate", "deploy"],
  ["exec", "jest", "--config", "./test/jest-e2e.json", "--runInBand"],
]) {
  const result = spawnSync(pnpm, args, { stdio: "inherit", env });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
