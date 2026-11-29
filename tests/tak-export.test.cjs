const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');

test('TAK download contains a standalone, editable Unknown Ground marker', async () => {
  const html = fs.readFileSync(path.join(__dirname, '../beta/index.html'), 'utf8');
  const source = html.slice(html.indexOf('/* ─────────────── waypoint exports'), html.indexOf('function saveBlob('));
  const context = vm.createContext({ Blob, TextEncoder, crypto: webcrypto });
  vm.runInContext(source, context);
  const blob = context.wpTAK({ lat: 12.25, lon: -7.5 }, 'Test & Check', 'A < B', null);
  // The exporter writes stored ZIP entries, so their XML payloads are readable here.
  const archive = Buffer.from(await blob.arrayBuffer()).toString('utf8');
  const marker = archive.match(/<event\b[\s\S]*?<\/event>/)[0];
  const uid = marker.match(/\buid="([^"]+)"/)[1];
  assert.match(marker, /type="a-u-G"/);
  assert.match(marker, /how="h-g-i-g-o"/);
  assert.match(marker, /lat="12.2500000" lon="-7.5000000"/);
  assert.match(marker, /callsign="Test &amp; Check"/);
  assert.match(marker, /<remarks>A &lt; B<\/remarks>/);
  assert.doesNotMatch(marker, /<(?:usericon|color|link)\b/);
  assert.ok(archive.includes('<Parameter name="uid" value="' + uid + '"/></Content>'));
});
