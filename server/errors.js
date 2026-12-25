/**
 * 業務エラーや入力チェックエラーなど、想定内の API エラーを表すクラス
 */
export class AppError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static validation(details) {
    return new AppError(400, 'VALIDATION_ERROR', '入力内容に誤りがあります', details);
  }

  static unauthorized(message = 'ログインしてください') {
    return new AppError(401, 'UNAUTHORIZED', message);
  }

  static forbidden(message = 'この操作を行う権限がありません') {
    return new AppError(403, 'FORBIDDEN', message);
  }

  static notFound(target = '対象') {
    return new AppError(404, 'NOT_FOUND', `指定された${target}は存在しません`);
  }

  static conflict(message) {
    return new AppError(409, 'CONFLICT', message);
  }
}
