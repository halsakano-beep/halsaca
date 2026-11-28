// ブラウザ標準の音声認識をラップする。音声データは扱わず、テキストだけを返す。
// iOS Safari などは無音や時間切れで勝手に終わるので、録音中なら新しいインスタンスで自動再開する。

export function isSpeechSupported(win = globalThis) {
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

const MSG = {
  unsupported: "このブラウザは音声認識に対応していません。iPhoneはSafari、PCはChromeで開いてください",
  "not-allowed": "マイクの使用が許可されていません。Safariの設定でマイクを許可してください",
  network: "音声認識の通信が不安定です。再接続を試みています",
  "restart-failed": "音声認識が止まりました。もう一度「開始」を押してください",
};

export function createTranscriber({
  Recognition,
  onFinal = () => {},
  onInterim = () => {},
  onState = () => {},
  onError = () => {},
  maxRestartFailures = 5,
}) {
  let running = false;
  let rec = null;
  let state = "idle";
  let failures = 0;
  let gotFinal = false;

  const setState = (s) => {
    if (s !== state) { state = s; onState(s); }
  };

  const spawn = () => {
    const r = new Recognition();
    r.lang = "ja-JP";
    r.continuous = true;
    r.interimResults = true;
    gotFinal = false;
    // iOS Safari は resultIndex を進めずに過去の確定文ごと送り直すことがあるため、
    // このインスタンスで確定済みの件数を自前で数え、それより先だけを見る。
    let finalized = 0;
    r.onresult = (e) => {
      if (r !== rec) return;
      let interim = "";
      for (let i = Math.min(e.resultIndex, finalized); i < e.results.length; i++) {
        const res = e.results[i];
        const text = res[0]?.transcript ?? "";
        if (res.isFinal) {
          if (i < finalized) continue;
          finalized = i + 1;
          if (text.trim()) { gotFinal = true; onFinal(text); }
        } else if (i >= finalized) {
          interim += text;
        }
      }
      onInterim(interim);
    };
    r.onerror = (e) => {
      if (r !== rec) return;
      const code = e.error;
      if (code === "not-allowed" || code === "service-not-allowed") {
        running = false;
        onError("not-allowed", MSG["not-allowed"]);
        setState("idle");
      } else if (code === "network") {
        onError("network", MSG.network);
      }
      // no-speech / aborted / audio-capture などは onend 側で再開を試みる
    };
    r.onend = () => {
      if (r !== rec) return;
      onInterim("");
      if (!running) { setState("idle"); return; }
      failures = gotFinal ? 0 : failures + 1;
      if (failures >= maxRestartFailures) {
        running = false;
        onError("restart-failed", MSG["restart-failed"]);
        setState("idle");
        return;
      }
      spawn();
    };
    rec = r;
    try {
      r.start();
    } catch {
      // 二重 start などで例外が出ても、onend が来なければ録音は止まって見えるだけ
    }
  };

  return {
    start() {
      if (running) return;
      if (!Recognition) {
        onError("unsupported", MSG.unsupported);
        return;
      }
      running = true;
      failures = 0;
      setState("listening");
      spawn();
    },
    stop() {
      if (!running) return;
      running = false;
      try { rec?.stop(); } catch { setState("idle"); }
    },
    get running() { return running; },
  };
}
