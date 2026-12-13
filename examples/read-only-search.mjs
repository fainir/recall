import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const choice = process.argv[2];
if (choice !== 'review' && choice !== 'handoff') {
  console.error('Usage: node examples/read-only-search.mjs review|handoff');
  process.exit(2);
}

const notes = {
  review: 'Before merging, follow [[checks]].',
  checks: 'Run the focused test before merging.\nDB_PASSWORD=fictional-example-421',
  handoff: 'For the next release, read [[owners]].',
  owners: 'The example release owner is the Docs team.',
};
const linked = choice === 'review' ? 'checks' : 'owners';
const release = 'https://github.com/fainir/recall/releases/download/v0.3.1/fainir-recall-0.3.1.tgz';
const folder = mkdtempSync(join(tmpdir(), 'recall-sample-'));

try {
  for (const [name, content] of Object.entries(notes)) writeFileSync(join(folder, name + '.md'), content);
  const requests = [
    {jsonrpc: '2.0', id: 1, method: 'initialize', params: {protocolVersion: '2025-11-25', capabilities: {}, clientInfo: {name: 'read-only-example', version: '1'}}},
    {jsonrpc: '2.0', method: 'notifications/initialized'},
    {jsonrpc: '2.0', id: 2, method: 'tools/call', params: {name: 'memory_recall', arguments: {requires: [choice]}}},
  ];
  const client = spawnSync('npm', ['exec', '--yes', '--package=' + release, '--', 'recall-mcp', '--dir', folder, '--read-only'], {
    input: requests.map(row => JSON.stringify(row)).join('\n') + '\n',
    encoding: 'utf8',
    timeout: 60000,
  });
  assert.equal(client.status, 0, client.error?.message || client.stderr);
  const response = client.stdout.trim().split('\n').map(line => JSON.parse(line)).find(row => row.id === 2);
  const text = response?.result?.content?.[0]?.text;
  assert.equal(typeof text, 'string');
  assert.ok(text.includes(notes[linked].split('\n')[0]));
  if (choice === 'review') assert.ok(text.includes('DB_PASSWORD=[redacted]'));
  assert.ok(!text.includes('fictional-example-421'));
  for (const [name, content] of Object.entries(notes)) assert.equal(readFileSync(join(folder, name + '.md'), 'utf8'), content);
  console.log('Read ' + choice + ' and linked ' + linked + '. All sample notes stayed unchanged.');
  if (choice === 'review') console.log('The fictional named value was masked.');
} finally {
  rmSync(folder, {recursive: true, force: true});
}
