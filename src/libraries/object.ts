import { smartHR } from "@typings/smartHR";

/**
 * Поверхностно расширяет целевой объект свойствами из массива источников
 * @param target — объект, который нужно дополнить
 * @param sources — массив объектов-источников
 * @returns модифицированный target
 * @throws если target не определён или sources не массив
 */
export function extend<T extends Object, K extends Object>(target: T, sources: K[]): T {
  if (smartHR.lib.type.isNull(target)) {
    throw new Error("Целевой объект должен быть определен");
  }

  if (ObjectType(sources) !== "JsArray" && smartHR.lib.type.entityType(sources) !== "array") {
    throw new Error("Аргумент sources должен быть массивом");
  }

  let source;
  let prop;

  for (let i = 0; i < sources.length; i++) {
    source = sources[i];
    if (smartHR.lib.type.isNull(source)) {
      continue;
    }

    if (smartHR.lib.type.entityType(source) != "JsObject") {
      throw new Error("Исходный элемент не является объектом");
    }

    for (prop in source) {
      target.SetProperty(prop, source[prop]);
    }
  }

  return target as T;
}

export function keys<T = Object>(obj: T) {
  if (smartHR.lib.type.isNull(obj)) {
    return [];
  }

  const keys = [];
  let key;

  for (key in obj) {
    keys.push(ObjectType(key) == "XmElem" ? (key as unknown as Object).Name : key);
  }

  return keys;
}

/**
 * Возвращает массив значений перечислимых свойств объекта (аналог Object.values)
 * @param obj — объект-источник
 * @returns массив значений
 */
export function values(obj: Object) {
  const values = [];
  let key;

  for (key in obj) {
    values.push(obj[key]);
  }

  return values;
}

/**
 * Возвращает массив пар [ключ, значение] перечислимых свойств
 * @param obj — объект-источник
 * @returns массив кортежей [key, value]
 */
export function entries(obj: Object) {
  const entries = [];
  let key;

  for (key in obj) {
    entries.push([key, obj[key]]);
  }

  return entries;
}
