// @ts-nocheck
/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Выполняет строку кода и возвращает примитивное значение
 * @param codeString Код
 * @param args зависимости
 * @param defaultValue Значение по умолчанию
 * @returns {value} результат
 */
export function optSafeEval<T = unknown, K = unknown>(codeString: string, args: any[], defaultValue: K): K | T {
  try {
    return SafeEval<T>(codeString, args);
  } catch (_error) {
    return defaultValue;
  }
}

/**
 * Выполняет код и возвращает результат. В случае ошибки, вернет текст ошибки
 * @param code Код
 * @param deps Зависимости
 * @returns {value}
 */
export function evalCode(code: string, deps: Object): string {
  try {
    const evalResult = SafeEval<string>(code, [deps]);

    return evalResult;
  } catch (_err) {
    return err.message;
  }
}

/**
 * Позволяет вызвать колбэки с любым типом функций.
 * @param cb - Функцияколбэк
 * @param args = Массив аргументов
 * @returns
 */
export function runCb<Cb = CallableFunction | XmlFormElem, Args = unknown[], Result = unknown>(
  cb: Cb,
  args: Args
): Result {
  if (DataType(cb) !== "object" || (ObjectType(cb) !== "JsFuncObject" && ObjectType(cb) !== "XmlFormElem")) {
    throw new Error("cb должен быть функцией");
  }

  if (!IsArray(args)) {
    throw new Error("args должен быть массивом");
  }

  if (ObjectType(cb) === "JsFuncObject") {
    const argNames = [];

    for (let index = 0; index < ArrayCount(args); index++) {
      argNames.push(`args[${index}]`);
    }

    const evalCode = `cb(${ArrayMerge(argNames, "This", ",")})`;

    return eval<Result>(evalCode);
  }

  const customDoc = OpenDocFromStr("<root></root>");
  const clone = (cb as XmlFormElem).Clone();
  customDoc.TopElem.FormElem.AddChildElem(clone);

  return CallObjectMethod<Result, Args>(customDoc.TopElem, customDoc.TopElem.FormElem.Child(0).Name, args);
}
