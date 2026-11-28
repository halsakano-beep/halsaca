import { test } from "node:test";
import assert from "node:assert/strict";
import { createTranscriber, isSpeechSupported } from "../js/transcriber.js";

function setup(opts = {}) {
  const instances = [];
  class FakeRecognition {
    constructor() { this.started = 0; this.stopped = 0; instances.push(this); }
    start() { this.started++; }
    stop() { this.stopped++; }
    abort() { this.aborted = true; }
    emitResult(results, resultIndex = 0) {
      const list = results.map(([text, isFinal]) => Object.assign([{ transcript: text }], { isFinal }));
      this.onresult?.({ resultIndex, results: list });
    }
    emitEnd() { this.onend?.(); }
    emitError(error) { this.onerror?.({ error }); }
  }
  const log = { finals: [], interims: [], states: [], errors: [] };
  const t = createTranscriber({
    Recognition: FakeRecognition,
    onFinal: (x) => log.finals.push(x),
    onInterim: (x) => log.interims.push(x),
    onState: (x) => log.states.push(x),
    onError: (code, msg) => log.errors.push({ code, msg }),
    ...opts,
  });
  const last = () => instances[instances.length - 1];
  return { t, instances, log, last };
}

test("configures ja-JP continuous interim", () => {
  const { t, last } = setup();
  t.start();
  assert.equal(last().lang, "ja-JP");
  assert.equal(last().continuous, true);
  assert.equal(last().interimResults, true);
  assert.equal(t.running, true);
});

test("restarts_without_duplicate_finals", () => {
  const { t, instances, log, last } = setup();
  t.start();
  last().emitResult([["あ", true]]);
  last().emitEnd();
  assert.equal(instances.length, 2);
  assert.equal(last().started, 1);
  last().emitResult([["い", true]]);
  assert.deepEqual(log.finals, ["あ", "い"]);
});

test("resultIndex prevents re-emitting earlier finals", () => {
  const { t, log, last } = setup();
  t.start();
  last().emitResult([["一", true]], 0);
  last().emitResult([["一", true], ["二", true]], 1);
  assert.deepEqual(log.finals, ["一", "二"]);
});

test("interim_then_final", () => {
  const { t, log, last } = setup();
  t.start();
  last().emitResult([["みつ", false]]);
  last().emitResult([["見積もり", true]]);
  assert.deepEqual(log.interims, ["みつ", ""]);
  assert.deepEqual(log.finals, ["見積もり"]);
});

test("not_allowed_stops", () => {
  const { t, instances, log, last } = setup();
  t.start();
  last().emitError("not-allowed");
  last().emitEnd();
  assert.equal(instances.length, 1);
  assert.equal(t.running, false);
  assert.equal(log.errors[0].code, "not-allowed");
  assert.match(log.errors[0].msg, /マイク/);
  assert.equal(log.states.at(-1), "idle");
});

test("no_speech_restarts", () => {
  const { t, instances, log, last } = setup();
  t.start();
  last().emitError("no-speech");
  last().emitEnd();
  assert.equal(instances.length, 2);
  assert.equal(log.errors.length, 0);
});

test("network error reports and retries", () => {
  const { t, instances, log, last } = setup();
  t.start();
  last().emitError("network");
  last().emitEnd();
  assert.equal(log.errors[0].code, "network");
  assert.equal(instances.length, 2);
  assert.equal(t.running, true);
});

test("gives_up_after_failures", () => {
  const { t, log, last } = setup();
  t.start();
  for (let i = 0; i < 6; i++) last().emitEnd();
  assert.equal(log.errors.at(-1).code, "restart-failed");
  assert.equal(t.running, false);
});

test("a final result resets the failure counter", () => {
  const { t, log, last } = setup();
  t.start();
  for (let i = 0; i < 4; i++) last().emitEnd();
  last().emitResult([["続き", true]]);
  for (let i = 0; i < 4; i++) last().emitEnd();
  assert.equal(log.errors.length, 0);
  assert.equal(t.running, true);
});

test("stop_does_not_restart", () => {
  const { t, instances, log, last } = setup();
  t.start();
  t.stop();
  assert.equal(last().stopped, 1);
  last().emitResult([["最後", true]]);
  last().emitEnd();
  assert.equal(instances.length, 1);
  assert.deepEqual(log.finals, ["最後"]);
  assert.equal(log.states.at(-1), "idle");
});

test("unsupported when no Recognition", () => {
  const log = [];
  const t = createTranscriber({ Recognition: null, onError: (c) => log.push(c) });
  t.start();
  assert.deepEqual(log, ["unsupported"]);
  assert.equal(t.running, false);
  assert.equal(isSpeechSupported({}), null);
  const F = function () {};
  assert.equal(isSpeechSupported({ webkitSpeechRecognition: F }), F);
});

test("iOS-style events that resend earlier finals with resultIndex 0 do not duplicate", () => {
  const { t, log, last } = setup();
  t.start();
  last().emitResult([["一", true]], 0);
  last().emitResult([["一", true], ["に", false]], 0);
  last().emitResult([["一", true], ["二", true]], 0);
  assert.deepEqual(log.finals, ["一", "二"]);
  assert.equal(log.interims.at(-1), "");
  assert.ok(log.interims.includes("に"));
});
