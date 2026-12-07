// Controla que los archivos del build no superen un tamaño máximo (comprimidos
// con gzip, igual que medía bundlewatch). Reemplaza a bundlewatch, que traía
// una versión de glob con un aviso de seguridad.
//
// Uso: node scripts/check-bundle-size.mjs [config]   (por defecto bundle-size.json)
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";

const configPath = process.argv[2] ?? "bundle-size.json";
const config = JSON.parse(await readFile(configPath, "utf8"));

const UNITS = { B: 1, KB: 1024, MB: 1024 * 1024 };

function parseSize(text) {
  const match = /^([\d.]+)\s*(B|KB|MB)$/i.exec(text.trim());
  if (!match) throw new Error(`Tamaño inválido: "${text}"`);
  return Number(match[1]) * UNITS[match[2].toUpperCase()];
}

function formatSize(bytes) {
  return bytes >= UNITS.MB
    ? `${(bytes / UNITS.MB).toFixed(2)} MB`
    : `${(bytes / UNITS.KB).toFixed(1)} KB`;
}

/** Solo se admite "*" en el nombre del archivo, por ejemplo dist/assets/*.js */
function toRegExp(pattern) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*");
  return new RegExp(`^${escaped}$`);
}

let failed = false;
for (const { path: pattern, maxSize } of config.files) {
  const dir = path.dirname(pattern);
  const matcher = toRegExp(path.basename(pattern));
  const limit = parseSize(maxSize);
  const names = (await readdir(dir).catch(() => [])).filter(name => matcher.test(name)).sort();

  if (names.length === 0) {
    console.error(`✗ Ningún archivo coincide con ${pattern}`);
    failed = true;
    continue;
  }

  for (const name of names) {
    const size = gzipSync(await readFile(path.join(dir, name))).length;
    const ok = size <= limit;
    if (!ok) failed = true;
    console.info(
      `${ok ? "✓" : "✗"} ${path.join(dir, name)}: ${formatSize(size)} (máximo ${maxSize})`,
    );
  }
}

if (failed) {
  console.error("\nAlgún archivo supera el tamaño máximo.");
  process.exit(1);
}
