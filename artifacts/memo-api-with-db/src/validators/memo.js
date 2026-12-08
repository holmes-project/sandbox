const CONTENT_MIN = 1;
const CONTENT_MAX = 16;

/**
 * パスパラメータのIDを検証し、数値で返す。不正なら null。
 */
function parseId(raw) {
  if (!/^[1-9]\d*$/.test(String(raw))) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id <= 2147483647 ? id : null; // MySQL INT 上限
}

/**
 * リクエストボディを検証する。エラーメッセージの配列を返す (空なら妥当)。
 */
function validateMemoBody(body) {
  const errors = [];

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return ['リクエストボディはJSONオブジェクトで指定してください'];
  }

  const { content } = body;

  if (content === undefined || content === null) {
    errors.push('content は必須です');
  } else if (typeof content !== 'string') {
    errors.push('content は文字列で指定してください');
  } else {
    // 絵文字などのサロゲートペアも1文字として数える (MySQLの文字数と一致させる)
    const length = [...content].length;
    if (content.trim().length === 0) {
      errors.push('content は空白のみにはできません');
    } else if (length < CONTENT_MIN || length > CONTENT_MAX) {
      errors.push(`content は${CONTENT_MIN}〜${CONTENT_MAX}文字で指定してください`);
    }
  }

  return errors;
}

module.exports = { parseId, validateMemoBody };
