import { smartHR } from "@typings/smartHR";
import { xqueryResult } from "@typings/smartHR/xml";

export function getItemByKey<T = unknown>(
  catalog: string,
  propertyName: string,
  propertyValue: unknown
): xqueryResult<T> | null {
  return (ArrayOptFirstElem(tools.xquery<xqueryResult<T>>(`for $elem in ${catalog}s where $elem/${propertyName} = ${XQueryLiteral(propertyValue)} return $elem`)) ?? null);
}

export function getItemIdByKey(
  catalog: string,
  propertyName: string,
  propertyValue: unknown
): number | null {
  const rowIdDb = ArrayOptFirstElem(tools.xquery<xqueryResult<{ id: number}>>(`for $elem in ${catalog}s where $elem/${propertyName} = ${XQueryLiteral(propertyValue)} return $elem/id`));
  return (!smartHR.lib.type.isNull(rowIdDb) ? rowIdDb.id.Value : null);
}

export function execute(
  sql: string,
  limit: number,
  offset: number,
  sort?: string
) {
  const config = smartHR.lib.xml.parseUrl("x-local://spxml_unibridge_config.xml");
  let connectionString = (ArrayOptFindByKey(config, "ConnectionString", "key")?.value);
  const database = (ArrayOptFindByKey(config, "Database", "key")?.value);
  let username = Trim(ArrayOptFindByKey(config, "Username", "key")?.value);
  let password = Trim(ArrayOptFindByKey(config, "Password", "key")?.value);

  if (StrContains(connectionString, "Trusted_Connection", true)) {
    connectionString = StrReplace(connectionString, "Trusted_Connection=true", "Trusted_Connection=Yes");
  } else {
    if (StrCharCount(username) > 0) {
      username = `User Id=${username}`;
    }

    if (StrCharCount(password) > 0) {
      password = `Password=${password}`;
    }
  }

  const db = new ActiveXObject("ADODB.Connection");
  const rs = new ActiveXObject("ADODB.Recordset");
  db.Open(`Provider=SQLOLEDB; ${connectionString}; Database=${database}; ${username}${password}`);

  if (!smartHR.lib.type.isNull(sort) && StrCharCount(sort) > 0) {
    rs.CursorLocation = 3;
  }

  try {
    rs.Open(sql, db);

    if (!smartHR.lib.type.isNull(sort) && StrCharCount(sort) > 0) {
      rs.Sort = ArrayExtract(sort.split(","), "StrRightRangePos(Trim(This), 1) + \" \" + (StrBegins(Trim(This), \"+\", true) ? \"ASC\" : \"DESC\")").join(", ");
    }
  } catch (error) {
    rs.Close();
    db.Close();
    throw new Error(`Запрос adodb не отработал: ${error}`);
  }

  let items;
  if (rs.EOF) {
    items = {
      total: 0,
      items: []
    };
  } else {
    items = range(rs, limit, offset);
  }

  rs.Close();
  db.Close();

  return items;
}

export function range(
  recordSet: ADODB.Recordset,
  limit = 20,
  offset = 0
) {
  const items = [];
  let row;
  let fieldIndex;
  let total = 0;
  let length = 0;

  recordSet.MoveFirst();

  while (!recordSet.EOF) {
    total++;

    if (total < offset) {
      recordSet.MoveNext();
      continue;
    }

    if (length >= limit) {
      recordSet.MoveNext();
      continue;
    }

    // eslint-disable-next-line prefer-const
    row = {};

    for (fieldIndex = 0; fieldIndex < recordSet.Fields.Count; fieldIndex++) {
      row.SetProperty(recordSet.Fields(fieldIndex).Name, recordSet.Fields(fieldIndex).Value);
    }

    items.push(row);

    recordSet.MoveNext();
    length++;
  }

  return {
    total: total,
    items: items
  };
}

/**
 * Делает Insert в таблицу (по умолчанию по 100 записей)
 * @param data - Данные
 * @param fieldNameList - Список имен полей
 * @param tableName - Имя таблицы
 * @returns
 */
export function bulkInsert<T>(
  data: T[],
  fieldNameList: string[],
  tableName: string
): boolean {
  const fieldString = `[${fieldNameList.join("], [")}]`;

  const sqlString = "sql:\
    INSERT INTO "+ tableName +" (" + fieldString + ")\
    VALUES @values\
  ";

  const inserLimit = 100;
  const rowsCount = ArrayCount(data);
  let valuesString = "";
  let fieldValue = null;
  let i = 0;
  let j = 0;
  let field = null;

  for (i = 0; i < rowsCount; i++) {
    valuesString += valuesString === "" ? "(" : ", (";

    for (j = 0; j < fieldNameList.length; j++) {
      field = fieldNameList[j];
      fieldValue = data[i].GetOptProperty(field, null);
      fieldValue = DataType(fieldValue) === "bool" ? (tools_web.is_true(fieldValue) ? 1 : 0) : fieldValue;
      fieldValue = (fieldValue === undefined || fieldValue === "" ? null : fieldValue);
      valuesString += (field === ArrayFirstElem(fieldNameList) ? "" : ", ") + SqlLiteral(fieldValue);
    }

    valuesString += ")";

    if ((i > 0 && (i % inserLimit == 0)) || ((i+1) === rowsCount)) {
      ArrayCount(XQuery(StrReplace(sqlString, "@values", valuesString)));
      valuesString = "";
    }
  }

  return true;
}

/**
 * Выполняет sql запрос и возвращает массив с js объектами
 * @param {string} sql Строка запроса
 * @returns
 */
export function xqueryJsArray<R = Object>(sql: string): R[] {
  return ArrayExtract<unknown, R>(ArraySelectAll(tools.xquery(sql)), "(smartHR.lib.format.BsToJs(This))");
}

/**
 * Возвращает результат запроса
 * @param {string} command - Команда запроса
 * @returns {T}
 */
export function query<T>(command: string) {
  return ArraySelectAll(tools.xquery<T>(command));
}

/**
 * Возвращает первый элемент из запроса
 * @param {string} command - Команда запроса
 * @returns {T}
 */
export function first<T>(command: string) {
  return ArrayOptFirstElem(query<T>(command));
}

/**
 * Возвращает результат запроса SQL
 * @param {string} command - Команда запроса
 * @returns {T}
 */
export function sql<T>(command: string) {
  if (StrBegins(command, "sql:", true)) {
    return query<T>(command);
  } else {
    return query<T>(`sql:\n${command}`);
  }
}
