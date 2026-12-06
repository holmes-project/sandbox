const MAX_CONTENT_LENGTH = 16;
const MAX_INT = 2147483647; // MySQL の INT の最大値

/**
 * 入力チェックのエラー（400 を返す）
 */
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.status = 400;
  }
}

/**
 * 本文をチェックし、前後の空白を除いた値を返す
 * - 必須（空・空白のみは不可）
 * - 16 文字まで（絵文字などのサロゲートペアも 1 文字として数える）
 */
function validateContent(body) {
  const content = body ? body.content : undefined;

  if (typeof content !== 'string') {
    throw new ValidationError('content は必須です（文字列で指定してください）');
  }

  const trimmed = content.trim();
  if (trimmed.length === 0) {
    throw new ValidationError('content を入力してください');
  }

  // [...str] でコードポイント単位に分割する（MySQL の文字数の数え方と一致）
  const length = [...trimmed].length;
  if (length > MAX_CONTENT_LENGTH) {
    throw new ValidationError(
      `content は${MAX_CONTENT_LENGTH}文字以内で入力してください（現在 ${length} 文字）`
    );
  }

  return trimmed;
}

/**
 * パスパラメータの id をチェックし、数値で返す
 */
function validateId(rawId) {
  if (!/^[1-9]\d*$/.test(String(rawId))) {
    throw new ValidationError('id は 1 以上の整数で指定してください');
  }
  const id = Number(rawId);
  if (id > MAX_INT) {
    throw new ValidationError('id が大きすぎます');
  }
  return id;
}

module.exports = {
  MAX_CONTENT_LENGTH,
  ValidationError,
  validateContent,
  validateId,
};
