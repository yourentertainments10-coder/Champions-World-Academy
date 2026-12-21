const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('both static form handlers prevent navigation and acknowledge input', () => {
  const handlers = {};
  const alerts = [];
  const document = {
    addEventListener(name, cb) { assert.equal(name, 'DOMContentLoaded'); cb(); },
    getElementById(id) { return { addEventListener(type, cb) { assert.equal(type, 'submit'); handlers[id] = cb; } }; }
  };
  vm.runInNewContext(fs.readFileSync('script.js', 'utf8'), {document, alert: value => alerts.push(value)});
  for (const id of ['registration-form', 'contact-form']) {
    let prevented = false;
    handlers[id]({preventDefault() { prevented = true; }});
    assert.equal(prevented, true);
  }
  assert.equal(alerts.length, 2);
});
