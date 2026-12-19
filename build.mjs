// Builds dist/index.html from src/index.template.html, injecting API keys from
// environment variables (ACE_511_KEY, CARTO_TILE_KEY). A local .env file is
// loaded if present; real environment variables take precedence.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

function loadEnv(file) {
  if (!existsSync(file)) return;
  for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}
loadEnv(join(root, '.env'));

const ace = process.env.ACE_511_KEY || '';
const carto = process.env.CARTO_TILE_KEY || '';
if (!ace) console.warn('Warning: ACE_511_KEY is not set; live 511 train data will not load.');
if (!carto) console.warn('Warning: CARTO_TILE_KEY is not set; basemap tiles may show a watermark.');

const tpl = readFileSync(join(root, 'src', 'index.template.html'), 'utf8');
const out = tpl.split('__ACE_511_KEY__').join(ace).split('__CARTO_TILE_KEY__').join(carto);
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'index.html'), out);
console.log('Built dist/index.html');
