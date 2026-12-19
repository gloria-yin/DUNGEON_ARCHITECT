import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jsonDir = join(root, 'json');
const fileName = readdirSync(jsonDir).find((name) => name.includes('V2.1.2'));
assert.ok(fileName, 'latest script json should exist');
const script = JSON.parse(readFileSync(join(jsonDir, fileName), 'utf8'));
const content = script.content;

const placeholders = [
  '{{MODULE_0_BLOCK}}',
  '{{副本名称}}',
  '{{副本主题}}',
  '{{评级}}',
  '{{人数}}',
  '{{竞争模式}}',
  '{{特殊要求}}',
  '{{队友姓名}}',
  '{{语言}}',
  '{{读取设定}}',
  '{{附加设定}}',
  '{{聊天记录}}',
  '{{req}}',
  '{{content}}',
  '{{MODULE_0_REVISION_BLOCK}}',
];

test('prompt placeholders use a replacer function', () => {
  for (const placeholder of placeholders) {
    const pattern = new RegExp(
      "\\.replace\\('" + placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "',\\s+\\(\\) =>",
    );
    assert.ok(
      pattern.test(content),
      placeholder + ' should be replaced with a function so dollar patterns stay literal',
    );
  }
});

test('dollar patterns in user text are kept as-is', () => {
  const userText = "price $$5, marker $&, tail $' and head $`";
  const result = 'before {{BLOCK}} after'.replace('{{BLOCK}}', () => userText);
  assert.equal(result, 'before ' + userText + ' after');
});
