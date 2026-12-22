import { copyFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
for (const file of readdirSync("out", { recursive: true })) {
  const normalized = file.replaceAll("\\", "/");
  const i = normalized.indexOf("__next.");
  if (i < 0 || !file.endsWith(".txt")) continue;
  const target = join(
    "out",
    normalized.slice(0, i) + normalized.slice(i).replaceAll("/", "."),
  );
  if (existsSync(dirname(target)) && !existsSync(target))
    copyFileSync(join("out", file), target);
}
