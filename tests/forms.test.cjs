const {test} = require('node:test');
const assert = require('node:assert/strict');

function loadPage(ids) {
  const handlers = {};
  const alerts = [];
  const previousDocument = global.document;
  const previousAlert = global.alert;
  const script = require.resolve('../script.js');
  try {
    global.document = {
      addEventListener(name, cb) { assert.equal(name, 'DOMContentLoaded'); cb(); },
      getElementById(id) {
        return ids.includes(id) ? {
          addEventListener(type, cb) {
            assert.equal(type, 'submit');
            handlers[id] = cb;
          }
        } : null;
      }
    };
    global.alert = value => alerts.push(value);
    delete require.cache[script];
    require(script);
    return {handlers, alerts, submit(id) {
      let prevented = false;
      const saved = global.alert;
      try {
        global.alert = value => alerts.push(value);
        handlers[id]({preventDefault() { prevented = true; }});
      } finally {
        if (saved === undefined) delete global.alert;
        else global.alert = saved;
      }
      assert.equal(prevented, true);
    }};
  } finally {
    delete require.cache[script];
    if (previousDocument === undefined) delete global.document;
    else global.document = previousDocument;
    if (previousAlert === undefined) delete global.alert;
    else global.alert = previousAlert;
  }
}

test('both static form handlers prevent navigation and acknowledge input', () => {
  const page = loadPage(['registration-form', 'contact-form']);
  page.submit('registration-form');
  page.submit('contact-form');
  assert.deepEqual(page.alerts, [
    'Registration submitted! We will contact you for the test slot.',
    'Thank you for contacting us! We will get back to you soon.'
  ]);
});

test('pages without either form do not register submit handlers', () => {
  const page = loadPage([]);
  assert.deepEqual(page.handlers, {});
  assert.deepEqual(page.alerts, []);
});

test('pages with only one form register only its own handler', () => {
  for (const id of ['registration-form', 'contact-form']) {
    const page = loadPage([id]);
    assert.deepEqual(Object.keys(page.handlers), [id]);
    page.submit(id);
    assert.equal(page.alerts.length, 1);
  }
});
