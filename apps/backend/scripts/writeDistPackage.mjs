import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const target = fileURLToPath(new URL("../dist/package.json", import.meta.url));

writeFileSync(target, `${JSON.stringify({ type: "module" }, null, 2)}\n`);
