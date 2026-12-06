const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// クライアント側の別オリジンからのAPI呼び出しを許可
app.use(cors());
app.use(express.json());

// ローカルメモリに保持するデータ（DBは使用しない）
// content は必須、1〜16文字の文字列
const localData = [
  "未達！",
  "少し散歩する",
  "サボるな！",
  "オハヨー",
  "カレーごくごく",
  "ストレッチ",
  "窓を開ける",
  "水を飲む",
  "早めに寝る",
  "おやつ休憩",
  "深呼吸する",
  "趣味を楽しむ"
];

const SCORE_MESSAGE = "次の３つの単語を乱数で表示して.";

// content の入力条件を確認する関数
function isValidContent(content) {
  return (
    typeof content === "string" &&
    content.length >= 1 &&
    content.length <= 16
  );
}

// 配列をシャッフルし、先頭から count 件を返す
function pickRandomItems(items, count) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, count);
}

// Read: ランダムに選んだ3件のデータを取得
app.get("/api/items", (req, res) => {
  if (localData.length < 3) {
    return res.status(500).json({
      error: "ランダム表示に必要なデータが3件未満です。"
    });
  }

  const selectedItems = pickRandomItems(localData, 1);

  const response = selectedItems.map((content) => ({
    score: SCORE_MESSAGE,
    content
  }));

  return res.status(200).json(response);
});

// APIの存在確認用
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// 未定義のURL
app.use((req, res) => {
  res.status(404).json({ error: "指定されたAPIは存在しません。" });
});

// エラー処理
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "サーバ内部でエラーが発生しました。" });
});

app.listen(PORT, () => {
  console.log(`APIサーバを起動しました: http://localhost:${PORT}`);
});
