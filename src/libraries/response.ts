import { smartHR } from "@typings/smartHR";
import { ResponseObject } from "@typings/shared";

/**
 * Подготовка объекта для ответа сервера
 * @param {string} text - Объект запроса
 * @param {number} code - Объект ответа
 * @param {string} [message=""] - Объект ответа сервера
 * @returns {Object}
 */
export function prepareError(text: string, code: number, message = "") {
  return prepareResponse(null, message, "failure", true, text, code);
}

/**
 * Подготовка объекта для ответа сервера
 * @param {Request} req - Объект запроса
 * @param {Response} res - Объект ответа
 * @param {string} executionResult - Объект ответа сервера
 * @returns {string}
 */
export function prepare(req: Request, res: Response, executionResult: string) {
  if (ObjectType(executionResult) === "JsObject") {
    const responseResult = smartHR.lib.response.prepareResponse(
      executionResult.GetOptProperty("result", null),
      executionResult.GetOptProperty("message", ""),
      executionResult.GetOptProperty("status", null),
      executionResult.GetOptProperty("error", false),
      executionResult.GetOptProperty("error_text", ""),
      executionResult.GetOptProperty("code", null)
    );

    return fit(req, res, responseResult);
  }

  return executionResult;
}

/**
 * Подготовка ответа сервера
 * @param {T} result - объъект запроса
 * @param {string} message - Объект ответа сервера
 * @param {string} status - Объект ответа сервера
 * @param {boolean} error - Объект ответа сервера
 * @param {string} text - Объект ответа сервера
 * @param {number} code - Объект ответа сервера
 * @returns {Object}
 */
export function prepareResponse<T>(
  result: T,
  message: string,
  status: string,
  error: boolean,
  text: string,
  code: number
): Object {
  status = tools_web.is_true(error)
    ? "failure"
    : smartHR.lib.type.isNull(status)
      ? "unknown"
      :status;
  error = smartHR.lib.type.isNull(error) ? false : tools_web.is_true(error);
  code = smartHR.lib.type.isNull(code) ? 200 : OptInt(code, 200);

  const responseObj = {};

  if (!smartHR.lib.type.isNull(result)) {
    responseObj.SetProperty("result", result);
  }

  if (!smartHR.lib.type.isNull(message)) {
    responseObj.SetProperty("message", message);
  }

  if (!smartHR.lib.type.isNull(text)) {
    responseObj.SetProperty("text", text);
  }

  responseObj.SetProperty("code", code);
  responseObj.SetProperty("error", error);
  responseObj.SetProperty("status", status);

  return responseObj;
}

/**
 * Формирование структуры ответа сервера
 * @param {Request} req - Объект запроса
 * @param {Response} res - Объект ответа
 * @param {T} response - Объект ответа сервера
 * @returns {string}
 */
export function fit<T>(Request: Request, Response: Response, response: T) {
  const responseContentType = Request.RespContentType;

  try {
    const code = OptInt(response.GetOptProperty("code"));
    const errorText = response.GetOptProperty("error_text") as unknown as string;

    if (code != 200) {
      Response.SetRespStatus(code, smartHR.lib.type.isNull(errorText) ? "Unknown" : errorText);
    }
  } catch (error) {
    smartHR.lib.log.write(`при проставлении кода ответа произошла ошибка: ${error}`);
  }

  if (responseContentType.indexOf("multipart/form-data") >= 0) {
    return tools_web.is_true(response.GetOptProperty("error"))
      ? response.GetOptProperty("error_text")
      : response.GetOptProperty("result");
  } else if (
    responseContentType.indexOf("application/json") !== -1
    || responseContentType.indexOf("text/html") !== -1
  ) {
    return tools.object_to_text(response, "json", 20);
  } else if (
    responseContentType.indexOf("text/html") !== -1
    || responseContentType.indexOf("text/plain") !== -1
  ) {
    return tools_web.is_true(response.GetOptProperty("error"))
      ? response.GetOptProperty("error_text")
      : response.GetOptProperty("result");
  }

  return tools_web.is_true(response.GetOptProperty("error"))
    ? response.GetOptProperty("error_text")
    : response.GetOptProperty("result");
}

/**
 * Ответ неуспешного запроса в формате json
 * @param {string} text - Результат запроса
 * @param {number} code - Http код ответа сервера
 * @param {T} result - Сообщение ответа сервера
 * @returns {ResponseObject<T>}
 */
export function fail<T = unknown>(text: string, code?: number, result?: T): ResponseObject<T> {
  result = smartHR.lib.type.isNull(result) ? null : result;
  text = smartHR.lib.type.isNull(text) ? null : Trim(text);
  code = OptInt(code, 500);
  return { status: "failure", error: true, error_text: text, code: code, result: result, message: null };
}

/**
 * Ответ успешного запроса в формате json
 * @param {string} text - Результат запроса
 * @param {number} code - Http код ответа сервера
 * @param {T} result - Сообщение ответа сервера
 * @returns {ResponseObject<T>}
 */
export function ok<T = unknown>(
  result: T,
  code?: number,
  message?: string,
  status?: ResponseObject["status"]
): ResponseObject<T> {
  result = smartHR.lib.type.isNull(result) ? null : result;
  message = smartHR.lib.type.isNull(message) ? null : message;
  status = smartHR.lib.type.isNull(status) ? "success" : status;
  code = OptInt(code, 200);
  return { status: status, error: false, error_text: null, code: code, result: result, message: message };
}

/**
 * Отправка файла в объекте Response
 * @param {string} data - данные объекта
 * @param {Request} req - Объект запроса
 * @param {Response} res - Объект ответа
 * @param {string} fileName - Название файла
 */
export function sendFile(data: string, req: Request, res: Response, fileName: string) {
  const ext = UrlPathSuffix(fileName);
  const contentType = ArrayOptFindByKey(tools_web.content_types.Object, ext, "ext");

  if (contentType !== undefined) {
    req.RespContentType = contentType.type;
  }

  req.AddRespHeader("Content-Disposition", "attachment;filename=" + fileName);
  req.AddRespHeader("Content-Length", String(StrLen(data)));
  res.Write(data);
}

/**
 * Отправка файла в объекте Response
 * @param {string} data - данные объекта
 * @param {Request} req - Объект запроса
 * @param {Response} res - Объект ответа
 * @param {string} fileName - Название файла
 */
export function file(res: Response, fileUrl: string, data: string) {
  res.OrigRequest.RespContentType = tools_web.url_std_content_type(fileUrl);
  res.OrigRequest.AddRespHeader("Content-Disposition", `attachment; filename=${UrlEncode(FileName(fileUrl))}${UrlPathSuffix(fileUrl)}`);
  res.OrigRequest.AddRespHeader("Content-Length", String(StrLen(data)));
  res.Stream.WriteStr(data);
}

/**
 * Отправляем на клиент содержимое файла
 * @param content - Содержимое файла
 * @param req - Объект Request
 * @param contentSize - Размер контента
 * @returns {void}
 */
export function sendRawContent(content: string, req: Request, contentSize: number) {
  const parts: number[][] = smartHR.lib.request.parseRangeHeader(req.Header.GetOptProperty("Range", "") as string, contentSize);

  if (ArrayCount(parts) === 0) {
    req.AddRespHeader("Content-Length", String(contentSize));
    req.RespStream.WriteStr(content);

    return;
  }
  content = StrRangePos(content, parts[0][0], parts[0][1]);
  sendContentPart(content, req, contentSize, parts);
}

/**
 * Отправляем на клиент часть содержимого файла, согласно запрашиваемой части в заголовке Range.
 * @param content - Содержимое файла
 * @param req - Объект Куйгуые
 * @param contentSize - Размер контента
 * @param parts - Запрашиваемые части
 * @returns {void}
 */
export function sendContentPart(content: string, req: Request, contentSize: number, parts: number[][]) {
  req.AddRespHeader("Accept-Ranges", "bytes");
  req.RespContentType = "text/plain";
  req.AddRespHeader("Content-Range", `bytes ${parts[0][0]}-${parts[0][1]}/${contentSize}`);
  req.AddRespHeader("Content-Length", String(StrLen(content)));
  req.SetRespStatus(206, "Partial Content");
  req.RespStream.WriteStr(content);
}

export function json<T>(
  res: Response,
  payload: T,
  status = 200,
  message: string = null
) {
  res.ContentType = "application/json; charset=utf-8;";

  if (status !== 200) {
    res.SetRespStatus(status, message);
  }

  if (smartHR.lib.type.isPrimitive(payload)) {
    res.Write(payload)
  } else {
    res.Write(tools.object_to_text(payload, "json"));
  }
}

export function abort(res: Response, message: string, status = 500) {
  json(
    res,
    { error: message },
    status,
    message
  );
}

export function unauthorized(res: Response, message: string = "Необходима авторизация") {
  return abort(res, message, 401);
}

export function forbidden(res: Response, message: string) {
  return abort(res, message, 403);
}

export function notFound(res: Response, message: string) {
  return abort(res, message, 404);
}

export function unsupportedMediaType(res: Response, message: string) {
  return abort(res, message, 415);
}

export function unprocessableContent(res: Response, message: string) {
  return abort(res, message, 422);
}
