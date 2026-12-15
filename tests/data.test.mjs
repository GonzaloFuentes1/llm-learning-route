import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT } from './helpers.mjs';

async function loadAgentData() {
  const source = await fs.readFile(path.join(ROOT, 'assets', 'agent-data.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, { filename: 'agent-data.js' });
  return sandbox.window.LATAMGPT_AGENT_DATA;
}

test('agent-data defines both es and pt with the same keys', async () => {
  const data = await loadAgentData();
  assert.ok(data && typeof data === 'object');
  const esKeys = Object.keys(data.strings.es).sort();
  const ptKeys = Object.keys(data.strings.pt).sort();
  assert.deepEqual(ptKeys, esKeys, 'pt translation keys must match es keys');
  for (const key of esKeys) {
    assert.equal(typeof data.strings.es[key], 'string', `es.${key} should be a string`);
    assert.equal(typeof data.strings.pt[key], 'string', `pt.${key} should be a string`);
  }
});

test('agent-data tour steps, nodes and links are well-formed', async () => {
  const data = await loadAgentData();
  for (const kind of ['hub', 'roadmap', 'guide']) {
    assert.ok(Array.isArray(data.tour[kind]) && data.tour[kind].length > 0, `tour.${kind} missing`);
    for (const step of data.tour[kind]) {
      assert.ok(typeof step.selector === 'string' && step.selector.length > 0,
        `tour.${kind} step missing selector: ${JSON.stringify(step)}`);
      assert.ok(step.title && step.title.es && step.title.pt, `tour.${kind} step missing bilingual title`);
      assert.ok(step.body && step.body.es && step.body.pt, `tour.${kind} step missing bilingual body`);
    }
  }
  assert.ok(data.nodes && data.nodes.start, 'nodes.start missing');
  for (const [id, node] of Object.entries(data.nodes)) {
    assert.ok(node.label && node.label.es && node.label.pt, `node ${id} missing bilingual label`);
    assert.ok(node.answers && node.answers.es && node.answers.pt, `node ${id} missing bilingual answers`);
    for (const child of node.children || []) {
      assert.ok(data.nodes[child], `node ${id} references unknown child ${child}`);
    }
    for (const link of node.links || []) {
      assert.ok(link.label && link.label.es && link.label.pt, `node ${id} link missing bilingual label`);
      assert.ok(typeof link.href === 'string' && link.href.length > 0, `node ${id} link missing href`);
    }
  }
});

test('downloadable quickstart PDFs exist for both languages', async () => {
  for (const lang of ['es', 'pt']) {
    const pdf = path.join(ROOT, 'downloads', `latamgpt-quickstart-v1.0-${lang}.pdf`);
    const stat = await fs.stat(pdf);
    assert.ok(stat.size > 100_000, `${lang} quickstart PDF looks too small (${stat.size} bytes)`);
    const header = await fs.readFile(pdf, { encoding: 'latin1', flag: 'r' });
    assert.ok(header.startsWith('%PDF-'), `${lang} quickstart is not a PDF`);
  }
});
