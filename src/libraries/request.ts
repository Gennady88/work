import { smartHR } from "@typings/smartHR";

export function getHeader(req: Request, name: string): string | null {
  const lowerCaseName = StrLowerCase(name);
  let header;

  for (header in req.Header) {
    if (StrLowerCase(header) == lowerCaseName) {
      return Trim(String(req.Header.GetOptProperty(header)));
    }
  }

  return null;
}

export function cors(Request: Request): void {
  const requestOrigin = getHeader(Request, "Origin");

  if (smartHR.lib.type.isNull(requestOrigin)) {
    return;
  }

  let allowedOrigin;

  for (allowedOrigin in smartHR.config.network.origins[smartHR.config.env]) {
    if (allowedOrigin != requestOrigin) {
      continue;
    }

    Request.AddRespHeader(
      "Access-Control-Allow-Origin",
      requestOrigin
    );
  }
}

export interface ResponseObject<T> {
  Body: T | null,
  BodyString: string,
  Header: Record<string, string | number>,
  HeaderString: string,
  RespCode: number,
  Url: string
}

/**
 * Отправляем HTTP запрос
 * @param {string} url - адрес
 * @param {string} method  - HTTP-метод
 * @param {string} body - Тело в виде строки
 * @param {string} headers - Строка с залоговками
 */
export function send<T>(url: string, method = "GET", body?: string, headers?: string): ResponseObject<T> {
  const client = tools.get_object_assembly("HttpRequest") as unknown as Websoft.Interfaces["HttpRequest"]["HttpRequest"];
  const response = client.Open(url, method, body, headers);

  if (client.Error !== 0) {
    throw client.ErrorMessage;
  }

  return {
    Body: tools.read_object(response.Body),
    BodyString: response.Body,
    Header: tools.read_object(response.Headers),
    HeaderString: response.Headers,
    RespCode: response.RespCode,
    Url: response.Url
  };
}

export function parseAcceptHeader(acceptString: string) {
  const result: unknown[] = [];
  const regExpPattern = "(?<content>(?<type>.+?)\\/(?<sub>.+?)(?:\\+(?<suffix>.+?))?)(?:;.*?(?:q=(?<weight>[.\\d]+))?.*?)?(:,|$)";

  const oAssembly = tools.dotnet_host.Object.GetAssembly("WebSoft.RegExp.dll");

  const regexp = oAssembly.CreateClassObject<Websoft.RegExp.RegExp>("Websoft.RegExp.RegExp");
  regexp.Global = true;
  regexp.IgnoreCase = true;
  regexp.MultiLine = true;
  regexp.Pattern = UrlDecode(regExpPattern);
  const matches = regexp.Execute(acceptString);

  if (matches.Count === 0) {
    throw new Error("Invalid media type");
  }

  let match;

  for (let i = 0; i < matches.Count; i++) {
    match = matches.Item(i);
    result.push({
      content: match.SubMatches(0),
      type: match.SubMatches(1),
      sub_type: match.SubMatches(2),
      suffix: match.SubMatches(3),
      weight: match.SubMatches(4),
    });
  }

  return result;
}

/**
 * парсит HTTP заголовок RAnge и возвращает массив запрашиваемых частей
 *
 * @param str - Строка заголовка
 * @param fileLength - Зазмер файла
 * @returns
 */
export function parseRangeHeader(str: string, fileLength: number): number[][] {
  if (StrCharCount(str) === 0) {
    return [];
  }

  str = StrReplace(str, " ", "");
  str = StrReplace(str, "bytes=", "");
  const ranges = str.split(",");
  const list = [];

  let i = 0;
  let start = 0;
  let finish = fileLength;

  for (i = 0; i < ranges.length; i++) {
    start = StrCharCount(ranges[i].split("-")[0]) > 0 ? OptInt(ranges[i].split("-")[0]) : start;
    finish = StrCharCount(ranges[i].split("-")[1]) > 0 ? OptInt(ranges[i].split("-")[1]) : fileLength;

    if (start > fileLength) {
      continue;
    }

    list.push([
      start,
      finish > fileLength ? fileLength : finish
    ]);
  }

  return list;
}
