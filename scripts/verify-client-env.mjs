import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const distDir = path.resolve("dist");
const blocked = ["GEMINI_API_KEY"];

async function collectFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(dir, entry.name);
      return entry.isDirectory() ? collectFiles(entryPath) : entryPath;
    }),
  );

  return files.flat();
}

const files = await collectFiles(distDir);

for (const file of files) {
  const content = await readFile(file, "utf8").catch(() => "");
  const match = blocked.find((token) => content.includes(token));

  if (match) {
    throw new Error(`Client build contains blocked token ${match} in ${file}`);
  }
}

console.log("Client build does not contain Gemini secret names.");
