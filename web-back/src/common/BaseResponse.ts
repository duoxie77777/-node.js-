export class BaseResponse<T = any> {
  code: number;
  message: string;
  data: T;

  constructor(code: number, message: string, data?: T) {
    this.code = code;
    this.message = message;
    this.data = data;
  }

  static success<T>(data?: T, message = 'success'): BaseResponse<T> {
    return new BaseResponse(200, message, data);
  }

  static error(message = 'error', code = 500): BaseResponse {
    return new BaseResponse(code, message, null);
  }

  static page<T>(list: T[], total: number, page: number, pageSize: number): BaseResponse {
    return new BaseResponse(200, 'success', { list, total, page, pageSize });
  }
}
