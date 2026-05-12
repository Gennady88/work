export function isArray(v: unknown): v is unknown[] {
  return DataType(v) == "object" && IsArray(v) && ObjectType(v) == "JsArray";
}

export function isBinary(v: unknown): v is Binary {
  return ObjectType(v) == "JsBinary";
}

/**
 * Проверяет значение на дату
 * @param value - Проверяемое значение
 * @returns {boolean}
 */
export function isDate(v: unknown): v is Date {
  return DataType(v) == "date" || OptDate(v) !== undefined;
}

export function isDef(v: unknown): v is object {
  return v !== undefined && v !== null;
}


export function isInt(v: unknown): v is number {
  return DataType(v) == "integer";
}
export function isNull(v: unknown): v is undefined | null | "" {
  const valueType = DataType(v);

  return valueType == "object" || valueType == "array"
    ? false
    : v == undefined || v == null || isStringEmpty(v);
}

export function isNumber(v: unknown): v is number {
  return isInt(v) || isReal(v);
}

export function isObject(v: unknown): v is Object {
  return DataType(v) === "object" && ObjectType(v) == "JsObject";
}

export function isReal(v: unknown): v is number {
  return DataType(v) == "integer";
}

export function isString(v: unknown): v is string {
  return DataType(v) == "string";
}

export function isStringEmpty(v: unknown): v is "" {
  v = RValue(v);

  if (!isString(v)) {
    return false;
  }

  return StrCharCount(v) === 0;
}

export function isUndef(v: unknown): v is undefined | null {
  return v === undefined || v === null;
}

/**
 * Выполняет функцию `makeSafe` над всеми элементами входного массива
 * @param { Array } entityArray Входной массив.
 * @param { string } [targetType=string] Целевой тип значения.
 * @param { any } [defaultValue=null] Значение по умолчанию, если проверка не пройдена.
 */
export function makeArraySafe<T, O = unknown>(
  arr: T[],
  targetType?: string,
  defaultValue?: unknown
): O[] {
  const result = [];
  let i;

  for (i = 0; i < arr.length; i++) {
    result.push(makeSafe(arr[i], targetType, defaultValue) as O);
  }

  return result;
}

/**
 * Выполняет коробочные функции "обезвреживания" данных над входным значением
 * @param { any } entity Входное значение.
 * @param { string } [targetType=string] Целевой тип значения.
 * @param { any } [defaultValue=null] Значение по умолчанию если проверка не пройдена
 */
export function makeSafe<T, K>(entity: T, targetType?: string, defaultValue?: K): unknown {
  targetType = targetType != undefined ? StrLowerCase(targetType) : "string";
  defaultValue = defaultValue != undefined ? defaultValue : null;

  const v: string = tools_web.convert_xss(String(entity));

  switch (targetType) {
    case "integer":
    case "number":
    case "int":
      return OptInt(v, defaultValue);
    case "real":
      return OptReal(v, defaultValue);
    case "xquery":
      return XQueryLiteral(v);
    case "sql":
      return SqlLiteral(v);
    case "boolean":
      return tools_web.is_true(v);
    case "date":
      return OptDate(v, defaultValue);
    default:
      return v;
  }
}

/**
 * @param entity
 * @param getRValue
 * @returns
 */
export function entityType(entity: unknown, getRValue = false): string {
  const type = ObjectType(entity);

  if (type == "XmLdsSeq") {
    return (entity as Object).PrimaryKey == "" ? "SqlRow" : "XQueryRow";
  }

  let dataType = DataType(entity);

  if (dataType == "XmElem" && getRValue) {
    try {
      dataType = DataType(RValue(entity));
      if (!isNull(dataType)) {
        return dataType;
      }
    } catch (_err) {
      //
    }
  }

  if (dataType != "object") {
    return dataType;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    (entity as XmlDocument).TopElem;

    return "XmlDoc";
  } catch (_err) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      (entity as XmlElem<unknown>).Doc;

      return "XmlElem";
    } catch (_err) {
      if (IsArray(entity)) {
        return "array";
      }

      return type;
    }
  }
}

/**
 * Возвращает примитивное значение
 * @param calue Поле XmlElem или примитив
 * @returns {unknown} Примитив
 */
export function getValue(value: unknown): unknown {
  const type = entityType(value);

  if (type == "XmlElem" || type == "string" || type == "integer") {
    return RValue(value);
  }

  return value;
}

export function isXmlElem(v: unknown): v is XmlMultiElem<unknown> {
  return entityType(v) === "XmlElem";
}

export function isBoolean(v: unknown): v is boolean {
  return DataType(v) == "bool";
}

export function isPrimitive(v: unknown): v is (number | boolean | string | undefined | null) {
  return isNumber(v) || isBoolean(v) || isString(v) || isUndef(v);
}
