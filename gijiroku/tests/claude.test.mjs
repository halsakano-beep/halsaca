import { test } from "node:test";
import assert from "node:assert/strict";
import { formatMinutes, GijirokuError, toUserMessage } from "../js/claude.js";
import { AuthenticationError, RateLimitError, APIConnectionError } from "../vendor/anthropic-sdk.mjs";

function fakeClient({ chunks = ["タイトル：A社", "\n---\n■目的\n", "・提案"], stop_reason = "end_turn", fail } = {}) {
  const calls = [];
  return {
    calls,
    beta: {
      messages: {
        stream(params, opts) {
          calls.push({ params, opts });
          const handlers = [];
          return {
            on(ev, cb) { if (ev === "text") handlers.push(cb); return this; },
            async finalMessage() {
              if (fail) throw fail;
              let acc = "";
              for (const c of chunks) { acc += c; handlers.forEach((h) => h(c, acc)); }
              return { stop_reason, content: [{ type: "text", text: acc }] };
            },
          };
        },
      },
    },
  };
}
const prompt = { system: "SYS", user: "USR" };

test("sends the pinned params", async () => {
  const client = fakeClient();
  await formatMinutes({ client, effort: "low", prompt });
  const p = client.calls[0].params;
  assert.equal(p.model, "claude-opus-5-5");
  assert.equal(p.max_tokens, 16000);
  assert.deepEqual(p.output_config, { effort: "low" });
  assert.deepEqual(p.betas, ["server-side-fallback-2026-07-01"]);
  assert.equal(p.fallbacks, "default");
  assert.equal(p.system, "SYS");
  assert.deepEqual(p.messages, [{ role: "user", content: "USR" }]);
});

test("streams partial results and returns the parsed final", async () => {
  const seen = [];
  const r = await formatMinutes({ client: fakeClient(), effort: "medium", prompt, onText: (x) => seen.push(x) });
  assert.deepEqual(r, { title: "A社", memo: "■目的\n・提案" });
  assert.equal(seen.length, 3);
  assert.deepEqual(seen[0], { title: "A社", memo: "" });
});

test("refusal becomes a GijirokuError", async () => {
  await assert.rejects(formatMinutes({ client: fakeClient({ stop_reason: "refusal" }), effort: "low", prompt }),
    (e) => e instanceof GijirokuError && e.code === "refusal");
});

test("empty output becomes a GijirokuError", async () => {
  await assert.rejects(formatMinutes({ client: fakeClient({ chunks: ["  "] }), effort: "low", prompt }),
    (e) => e instanceof GijirokuError && e.code === "empty");
});

test("toUserMessage maps SDK errors to Japanese", () => {
  const auth = Object.create(AuthenticationError.prototype);
  const rate = Object.create(RateLimitError.prototype);
  const net = Object.create(APIConnectionError.prototype);
  assert.match(toUserMessage(auth), /APIキー/);
  assert.match(toUserMessage(rate), /上限|混み/);
  assert.match(toUserMessage(net), /通信/);
  assert.match(toUserMessage(new GijirokuError("no-key")), /設定/);
  assert.match(toUserMessage(new GijirokuError("refusal")), /断/);
  assert.match(toUserMessage(new Error("x")), /失敗/);
});
