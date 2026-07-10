#!/usr/bin/env node
/**
 * Generate dist/llms-full.txt at build time: llms.txt followed by the full
 * SKILL.md body, for tools that fetch /llms-full.txt by convention (or that
 * expand llms.txt without following links). Runs after `vite build`; the
 * sources of truth stay public/llms.txt + public/agents/skill/push-pusd/SKILL.md.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url)); // app/scripts
const APP = resolve(here, '..'); // app

const llms = readFileSync(resolve(APP, 'public/llms.txt'), 'utf8');
const skill = readFileSync(resolve(APP, 'public/agents/skill/push-pusd/SKILL.md'), 'utf8');

const out = `${llms.trimEnd()}

---

# Full skill: push-pusd

The complete integration skill, inlined from
https://pusd.push.org/agents/skill/push-pusd/SKILL.md

${skill.trimEnd()}
`;

const dist = resolve(APP, 'dist');
if (!existsSync(dist)) {
  console.error('generate-llms-full: app/dist not found — run vite build first');
  process.exit(1);
}
writeFileSync(resolve(dist, 'llms-full.txt'), out);
console.log('✓ dist/llms-full.txt generated');
