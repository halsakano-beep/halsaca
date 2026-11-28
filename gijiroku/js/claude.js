// Claude API で議事録に整える。ブラウザから直接呼ぶ（キーは端末内にだけ保存）。
import { Anthropic, AuthenticationError, RateLimitError, APIConnectionError } from "../vendor/anthropic-sdk.mjs";
import { parseOutput } from "./prompt.js";

export const MODEL = "claude-opus-5-5";

export class GijirokuError extends Error {
  constructor(code, message) {
    super(message || code);
    this.code = code;
  }
}

export function createClient(apiKey) {
  if (!apiKey) throw new GijirokuError("no-key");
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
}

export async function formatMinutes({ client, effort, prompt, onText, signal }) {
  const stream = client.beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 16000,
      output_config: { effort },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: prompt.system,
      messages: [{ role: "user", content: prompt.user }],
    },
    signal ? { signal } : undefined,
  );
  if (onText) stream.on("text", (_delta, snapshot) => onText(parseOutput(snapshot)));
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") throw new GijirokuError("refusal");
  const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  if (!text.trim()) throw new GijirokuError("empty");
  return parseOutput(text);
}

export function toUserMessage(err) {
  if (err instanceof GijirokuError) {
    switch (err.code) {
      case "no-key": return "APIキーが未設定です。右上の⚙（設定）から入力してください";
      case "refusal": return "この内容は整形を断られました。文字起こしを見直して、もう一度試してください";
      case "empty": return "整形結果が空でした。もう一度「議事録に整える」を押してください";
      default: return "整形に失敗しました。もう一度試してください";
    }
  }
  if (err instanceof AuthenticationError) return "APIキーが正しくありません。設定でキーを確認してください";
  if (err instanceof RateLimitError) return "利用上限に達したか、混み合っています。少し待ってからもう一度試してください";
  if (err instanceof APIConnectionError) return "通信できませんでした。電波の良い場所でもう一度試してください";
  if (err?.name === "AbortError") return "中止しました";
  return "整形に失敗しました。もう一度試してください" + (err?.message ? `（${err.message}）` : "");
}
