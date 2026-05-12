import { smartHR } from "@typings/smartHR";

/**
 * @param value
 * @param array
 * @returns
 */
export function getDeclension(value: number, array: string[]): string {
  const cases = [2, 0, 1, 1, 1, 2];

  return array[(value % 100 > 4 && value % 100 < 20) ? 2 : cases[Min(value % 10, 5)]];
}

type Unwrapped<T> = {
  [K in keyof T]: T[K] extends XmlElem<unknown> ? T[K]["Value"] : T[K];
}

/**
 * Преобразует XmlElem объект в простой объект.
 * @param foreignObj
 * @returns
 */
export function BsToJs<T>(foreignObj: XmElem<T>): Unwrapped<T> {
  const tempObj = {};
  let prop;

  for (let i = 0; i < ArrayCount(foreignObj as unknown as unknown[]); i++) {
    prop = (foreignObj as unknown as unknown[])[i] as XmlElem<unknown>;

    try {
      tempObj.SetProperty(prop.Name as string, prop.Value);
    } catch (_error) {
      continue;
    }
  }

  return tempObj as Unwrapped<T>;
}

/**
 * Преобразует дату в SQL формат
 * @param date - Дата
 * @returns string
 */
export function getSqlDate(date: Date): string {
  const _date = StrXmlDate(new Date(date));

  if (_date !== undefined) {
    return SqlLiteral(_date.split("+")[0]);
  }
}

export interface lazyQuerysetWalkerParams {
  q?: string;
  fields?: string;
  offset?: string;
  limit?: string;
  sort?: string;
}

export interface lazyQuerysetWalkerResult<T = unknown> {
  total: number;
  pages: number;
  limit: number;
  items: T[];
}

export interface lazyQuerysetWalkerOptions {
  search?: boolean;
  scheme?: Record<string, "string" | "date" | "integer">;
}

export function parseSortParam(sortParam: string): string {
  sortParam = Trim(sortParam);

  return `${CodeLiteral(sortParam.slice(1))}, ${CodeLiteral(sortParam.slice(0, 1))}`;
}

export function parseFieldParam(fieldParam: string): string {
  return `${fieldParam}: smartHR.lib.type.getValue(${fieldParam})`;
}

export function parseSearchParam(searchParam: string, isObject: boolean, schema: {}): string {
  const operations = {
    "~": "StrContains($prop, $value, true)",
    "[eq]": "$prop === $value",
    "[gte]": "$prop >= $value",
    "[lte]": "$prop <= $value",
    "[lt]": "$prop < $value",
    "[gt]": "$prop > $value"
  };

  let operation = undefined;

  for (operation in operations) {
    if (StrContains(searchParam, operation)) {
      const fields = searchParam.split(operation);
      let value: unknown = fields[1];
      let prop: unknown = isObject ? `This.${fields[0]}` : "This";
      const evalStr = operations.GetOptProperty(operation);
      const dataType = schema.GetOptProperty((isObject ? fields[0] : "This"), "string") as string;

      value = dataType === "date"
        ? CodeLiteral(OptDate(value, Date()))
        : dataType === "integer"
          ? OptInt(value)
          : CodeLiteral(StrLowerCase(UrlDecode(value as string)));

      prop = dataType === "date"
        ? `OptDate(${prop})`
        : dataType === "integer"
          ? `OptInt(${prop})`
          : prop;

      return StrReplace(
        StrReplace(evalStr as string, "$prop", prop as string),
        "@value",
        value as string
      );
    }
  }

  return "true";
}

/**
 * Обрабатывает запросы при получении списков
 * Поддерживает пагинацию, сортировку, поиск по полям и выбор полей.
 * @param items - Массив данных
 * @param params - Query параметры (объект)
 * @param options - дополнительные парметры
 */
export function lazyQuerysetWalker<T = Object>(
  items: T[],
  params: lazyQuerysetWalkerParams = {},
  options: lazyQuerysetWalkerOptions = {}
): lazyQuerysetWalkerResult {
  const page = OptInt(params.GetOptProperty("page"), 1);
  const limit = Min(Max(OptInt(params.GetOptProperty("limit"), 20), 1), 400);
  const sort = params.GetOptProperty("sort");
  const fields = params.GetOptProperty("fields", "");
  const isObjectArray = DataType(ArrayOptFirstElem(items)) === "object";
  const itemsProps = isObjectArray ? smartHR.lib.object.keys(ArrayOptFirstElem(items)) : [];
  const searchParam = StrReplace(String(params.GetOptProperty("q", "")), "+", " ");

  let total = ArrayCount(items);
  let totalPages = (total % limit != 0 ? Int(Real(total) / Real(limit) + 1) : total / limit);

  if (
    tools_web.is_true(options.GetOptProperty("search", true))
    && StrCharCount(searchParam) > 0
  ) {
    const searchparams = searchParam.split(";");
    const searchString = ArrayExtract(searchparams, `parseSearchParam(This, ${isObjectArray}, ${EncodeJson(options.GetOptProperty("schema", {}))})`).join(" && ");
    items = SafeEval(`ArraySelect(items, ${CodeLiteral(searchString)})`, [{ items: items }]) as T[];
    total = ArrayCount(items);
    totalPages = (total % limit != 0 ? Int(Real(total) / Real(limit) + 1) : total / limit);
  }

  if (isObjectArray && itemsProps.length > 0) {
    if (!smartHR.lib.type.isNull(sort)) {
      const sortArray = ArraySelect(
        sort.split(","),
        // eslint-disable-next-line max-len
        "(StrBegins(This, \"+\", true) || StrBegins(This, \"-\", true)) && StrCharCount(This) > 1 && itemsProps.indexOf(This.slice(1)) >= 0"
      );

      if (sortArray.length > 0) {
        const sortString = ArrayExtract(sortArray, "parseSortParam(This)").join(", ");
        items = SafeEval(`ArraySort(items, ${sortString})`, [{ items }]) as T[];
      }
    }

    items = ArrayRange(items, (page - 1) * limit, limit);

    if (!smartHR.lib.type.isNull(fields)) {
      const fieldsArray = ArraySelect(ArrayExtract(fields.split(","), "Trim(This)"), "itemsProps.indexOf(This) >= 0");

      if (fieldsArray.length === 0) {
        items = ArrayExtract(items, null);
      }

      const fieldsString = ArrayExtract(fieldsArray, "parseFieldParam(This)").join(", ");
      items = ArrayExtract(items, `({ ${fieldsString} })`);
    }
  } else {
    items = ArrayRange(items, (page - 1) * limit, limit);
  }

  return {
    total: total,
    pages: totalPages,
    limit: limit,
    items: items
  };
}

/**
 * Преобразует строку в формат для поиска SQL.
 */
export function getSqlSearchValue(string: string): string {
  if (smartHR.lib.type.isNull(string)) {
    return "NULL";
  }

  return SqlLiteral(`%${String(string)}%`);
}
