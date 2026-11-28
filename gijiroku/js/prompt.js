// テンプレートと文字起こしから Claude への指示を組み立て、返ってきた文章をタイトル／メモに分ける。

const SYSTEM = `あなたは営業担当者の議事録係です。対面の商談を音声認識で文字にしたテキストを受け取り、Sansanのコンタクト（接点記録）に貼る議事録に整えます。

必ず守ること:
1. 文字起こしに無いことは書かない。推測で埋めない。聞き取れない・曖昧な箇所は、その場所に「（要確認）」と書く。
2. 文字起こしに話者の区別は無い。文脈から自社側（記録者）と先方の発言を推し量る。どちらの発言か確信が持てないときは断定しない。
3. 「えー」「あの」「えっと」などのつなぎ言葉、言い直し、相づちは落とす。
4. 数字・日付・金額・数量・商品名・社名・人名などの固有名詞は、文字起こしどおりに書く。音声認識の誤変換と思われるものも勝手に直さず、「（要確認）」を添える。
5. テンプレートの見出しはすべて、指定の順番で出す。該当する内容が無い見出しは「なし」と書く。

出力形式（これ以外は何も書かない。前置きも後書きも不要）:
タイトル：<タイトル1行>
---
<メモ本文>

メモ本文の見出しは「■見出し」の形で1行に書き、その下に内容を書く。Markdownの記号（#、**、表）は使わない。Sansanにそのまま貼るプレーンテキストにする。`;

const STYLE = {
  bullet: "内容は「・」で始まる箇条書きにし、文末は体言止めにする。",
  desu: "内容は「です・ます」調の短い文で書く。",
};

export function buildPrompt({ template, client, purpose, transcript, today }) {
  const sections = template.sections
    .map((s) => "■" + s.heading + (s.hint ? `\n  （書き方: ${s.hint}）` : ""))
    .join("\n");
  const user = [
    "# 商談の情報",
    `相手先：${client?.trim() || "（未入力）"}`,
    `目的：${purpose?.trim() || "（未入力）"}`,
    `日付：${today}`,
    "",
    "# テンプレート",
    `タイトルの書き方：${template.titleRule || "相手先と用件が一目で分かる短い1行"}`,
    "（{相手先}{目的}{日付} は上の商談の情報で置き換える。未入力なら文字起こしから読み取り、読み取れなければ省く）",
    "",
    "見出し（この順番で）:",
    sections,
    "",
    `文体：${STYLE[template.style] || STYLE.bullet}`,
    template.extra?.trim() ? `\n追加の指示：\n${template.extra.trim()}` : "",
    "",
    "# 文字起こし",
    "<transcript>",
    transcript,
    "</transcript>",
  ].join("\n");
  return { system: SYSTEM, user };
}

const TITLE_RE = /^\s*タイトル\s*[：:]\s*(.*)$/;

export function parseOutput(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const ti = lines.findIndex((l) => l.trim() !== "");
  const m = ti >= 0 ? lines[ti].match(TITLE_RE) : null;
  if (!m) return { title: "", memo: text.trim() };
  const sep = lines.findIndex((l, i) => i > ti && l.trim() === "---");
  return {
    title: m[1].trim(),
    memo: sep < 0 ? "" : lines.slice(sep + 1).join("\n").trim(),
  };
}
