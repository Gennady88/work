
import {
  PaginationStoredProcedureResult,
  StoredProceduresArgs,
  StoredProceduresResponses
} from "@typings/shared";
import { smartHR } from "@typings/smartHR";
import { wshcmx } from "@wshcmx/lib";

/**
 * Преобразовывает дату в SQL формат
 * @param date - Дата
 * @returns string
 */
export function getDateProc(date: Date): string {
  const _date = StrXmlDate(new Date(date));

  if (_date === undefined) {
    return "NULL";
  }

  return _date.split("+")[0];
}

export function date(v: Date | string) {
  v = OptDate(v);

  if (v === undefined) {
    return "NULL";
  }

  return `CAST(${SqlLiteral(v)} AS DATETIME2)`;
}

export function number<T>(v: T) {
  return OptInt(v, "NULL");
}

export function array<T extends unknown[]>(v: T) {
  if (!smartHR.lib.type.isArray(v)) {
    return "NULL";
  }

  if (v.length === 0) {
    return "NULL";
  }

  return v.join(",");
}

export function like<T>(v: T, wrap = true) {
  if (v === undefined || v === null || smartHR.lib.type.isStringEmpty(v)) {
    return "NULL";
  }

  if (wrap) {
    return SqlLiteral(`%${String(v)}%`);
  } else {
    return `%${String(v)}%`;
  }
}

function getNamedArg(param: string, value: unknown) {
  return `@${param} = ${value}`;
}

export function addObjectParameters<T extends keyof StoredProceduresArgs>(params: StoredProceduresArgs[T]) {
  if (!smartHR.lib.type.isObject(params)) {
    return "";
  }

  const keys = smartHR.lib.object.keys(params) as string[];
  const escapedParams = [];
  let param;

  for (let i = 0; i < keys.length; i++) {
    param = params.GetOptProperty(keys[i]);

    if (smartHR.lib.type.isString(param) && param == "NULL") {
      escapedParams.push(getNamedArg(keys[i], "NULL"));
    } else if (smartHR.lib.type.isNumber(param)) {
      escapedParams.push(getNamedArg(keys[i], number(param)));
    } else if (smartHR.lib.type.isArray(param)) {
      if ((param as unknown[]).length === 0) {
        escapedParams.push(getNamedArg(keys[i], "NULL"));
      } else {
        escapedParams.push(getNamedArg(keys[i], SqlLiteral((param as unknown[]).join(", "))));
      }
    } else {
      escapedParams.push(getNamedArg(keys[i], SqlLiteral(param)));
    }
  }

  return escapedParams.join(", ");
}

export function convertOrderBy(orderby: string) {
  if (orderby === null || orderby === undefined || smartHR.lib.type.isStringEmpty(orderby)) {
    return null;
  }

  const sortOptions = [];
  let sortOption;
  const fields = orderby.split(",");

  for (let i = 0; i < fields.length; i++) {
    sortOption = Trim(String(fields[i])).split(" ");

    if (sortOption.length < 2 || smartHR.lib.type.isStringEmpty(sortOption[1])) {
      sortOptions.push(`${sortOption[0]}`);
    } else {
      sortOptions.push(`${sortOption[0]} ${StrUpperCase(sortOption[1])}`);
    }
  }

  return sortOptions.join(", ");
}

function parseSelectParameters(value: string) {
  const params = [];
  const splittedValue = value.split(",");
  let trimmedValue;

  for (let i = 0; i < splittedValue.length; i++) {
    trimmedValue = Trim(String(splittedValue[i]));

    if (smartHR.lib.type.isStringEmpty(trimmedValue)) {
      continue;
    }

    params.push(trimmedValue);
  }

  return params;
}

type ProcedureOptions = {
  page: number;
  size: number;
  select: string;
  orderby: string;
};

export function rawPaginationProcedure<
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  _T,
  P extends keyof StoredProceduresArgs = keyof StoredProceduresArgs
>(
  procedureName: P,
  params: StoredProceduresArgs[P],
) {
  return `exec ${String(procedureName)} ${addObjectParameters(params)};`;
}

export function execPaginationProcedure<
  P extends keyof StoredProceduresArgs = keyof StoredProceduresArgs,
  T = StoredProceduresResponses[P],
>(
  procedureName: P,
  params: StoredProceduresArgs[P],
  options: ProcedureOptions
): PaginationStoredProcedureResult<T> {
  if (smartHR.env.IS_DOCKER) {
    const result = wshcmx.sql.executePaginationProcedure<T>(procedureName, options, params as Record<string, unknown>);
    return {
      items: result.items,
      total: result.total,
      page: options.page,
      size: options.size
    };
  }

  const db = new ActiveXObject("ADODB.Connection");
  db.ConnectionString = smartHR.env.CONNECTION_STRING;
  db.Provider = "SQLOLEDB";
  db.CursorLocation = 3;
  db.Open();

  let rs = db.Execute(`exec ${String(procedureName)} ${addObjectParameters(params)};`);

  const selectParameters = parseSelectParameters(options.select);
  const isSelect = selectParameters.length > 0;
  const items = [];

  if (!smartHR.lib.type.isStringEmpty(options.orderby)) {
    rs.Sort = convertOrderBy(options.orderby);
  }

  const pageSize = Min(OptInt(options.GetOptProperty("size"), 400), 400);
  const page = Max(OptInt(options.GetOptProperty("page")), 1);

  rs.PageSize = pageSize;

  if (rs.RecordCount !== 0) {
    rs.AbsolutePage = page;
  }

  let i = page * pageSize;
  const end = i + pageSize;
  let j;
  let object;
  let fieldName;

  while (!rs.EOF && i < end) {
    object = {};

    for (j = 0; j < rs.Fields.Count; j++) {
      fieldName = rs.Fields(j).Name;

      if (isSelect && selectParameters.indexOf(fieldName) === -1) {
        continue;
      }

      object.SetProperty(fieldName, rs.Fields(j).Value);
    }

    items.push(object as T);
    i++;
    rs.MoveNext();
  }

  rs = rs.NextRecordset();
  const total = OptInt(rs.Fields(0).Value, 0);
  db.Close();

  return {
    total,
    page: page,
    size: pageSize,
    items
  };
}

export function execProcedure<
  P extends keyof StoredProceduresArgs = keyof StoredProceduresArgs,
  T = StoredProceduresResponses[P],
>(
  procedureName: P,
  params: StoredProceduresArgs[P],
  options?: {
    timeout: number,
    no_result: boolean
  }
): T[] {
  if (smartHR.env.IS_DOCKER) {
    return wshcmx.sql.executeProcedure(procedureName, params as Record<string, unknown>);
  }

  const db = new ActiveXObject("ADODB.Connection");
  db.ConnectionString = smartHR.env.CONNECTION_STRING;
  db.CommandTimeout = options?.GetOptProperty("timeout") ?? 600;
  db.Provider = "SQLOLEDB";
  db.Open();

  const rs = db.Execute(`exec ${String(procedureName)} ${addObjectParameters(params)};`);
  if (tools_web.is_true(options?.GetOptProperty("no_result"))) {
    return;
  }

  const items = [];
  let j;
  let object;
  let fieldName;

  while (!rs.EOF) {
    object = {};

    for (j = 0; j < rs.Fields.Count; j++) {
      fieldName = rs.Fields(j).Name;
      object.SetProperty(fieldName, rs.Fields(j).Value);
    }

    items.push(object as T);
    rs.MoveNext();
  }

  db.Close();

  return items;
}

export function execNonQuery(
  sql: string,
  options?: {
    timeout: number
  }
) {
  if (smartHR.env.IS_DOCKER) {
    wshcmx.sql.executeQuery(sql);
    return;
  }

  const db = new ActiveXObject("ADODB.Connection");
  db.ConnectionString = smartHR.env.CONNECTION_STRING;
  db.Provider = "SQLOLEDB";
  db.CommandTimeout = options?.GetOptProperty("timeout") ?? 600;
  db.Open();
  db.Execute(sql);
  db.Close();
}
