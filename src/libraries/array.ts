import { smartHR } from "@typings/smartHR";

/**
 * Последовательный обход массива с передачей индекса и элемента в колбэк
 * @param array — массив значений
 * @param func — колбэк (index: number, item: unknown) => void
 * @returns ничего (void)
 */
export function forEach(array: unknown[], func: CallableFunction) {
  array = ArrayDirect(array);
  let i = 0;

  for (i = 0; i < array.length; i++) {
    func(i, array[i])
  }
}

/**
 * Проекция массива: применяет функцию к каждому элементу и возвращает новый массив результатов
 * @param array — исходный массив
 * @param func — функция-преобразователь (index: number, item: unknown) => unknown
 * @returns новый массив результатов
 */
export function map(array: unknown[], func: CallableFunction) {
  array = ArrayDirect(array);
  let i = 0;
  const results = [];

  for (i = 0; i < array.length; i++) {
    results.push(func(i, array[i]));
  }

  return results;
}

export function keys(array: unknown[]) {
  const results = [];

  for (let i = 0; i < array.length; i++) {
    results.push(i);
    i++;
  }

  return results;
}

export function pop(array: unknown[]) {
  return ArrayRange(array, 0, ArrayCount(array) - 1);
}

export function reverse(array: unknown[]) {
  if (!IsArray(array)) {
    throw new Error("Аргумент не является массивом");
  }

  array = ArraySelectAll(array);
  const reverseArray = [];
  let i = 0;
  for (i = array.length - 1; i >= 0; i--) {
    reverseArray.push(array[i]);
  }

  return reverseArray;
}

export function concat(arrayList: unknown[][]) {
  let result: unknown[] = [];
  let i = 0;

  for (i = 0; i < arrayList.length; i++) {
    result = ArrayUnion(result, arrayList[i]);
  }

  return result;
}

/**
 * Возвращает сумму значений поля
 * @param array - массив
 * @param expression - выражение для поля
 * @returns сумма значений поля
 */
export function sum<T = unknown>(array: T[], expression = "This"): number {
  if (smartHR.lib.type.isNull(array)) {
    return 0;
  }

  if (DataType(ArrayOptFirstElem(array)) === "object") {
    return ArraySum(array, expression);
  }

  const accumulator: number = 0;
  ArrayExtract(array, `accumulator += OptReal(${expression}, 0); return This;`);

  return accumulator;
}

/**
 * Возвращает среднее значение по полю
 * @param array - масиив
 * @param expression - выражение для поля
 * @returns среднее значение по полю
 */
export function mean<T = unknown>(array: T[], expression = "This"): number {
  if (smartHR.lib.type.isNull(array)) {
    return 0;
  }

  return OptReal(sum(array, expression) / ArrayCount(array));
}

/**
 * Возвращает медиану по полю
 * @param array - масиив
 * @param expression - выражение для поля
 * @returns медиана по полю
 */
export function median(array: number[], expression = "This"): number {
  if (smartHR.lib.type.isNull(array)) {
    return 0;
  }

  const copyArray = ArraySort(array, expression, "+");
  const middleIndex: number = OptInt(ArrayCount(copyArray) / 2);

  if (copyArray.length % 2 != 0) {
    return copyArray[middleIndex];
  } else {
    return (copyArray[middleIndex - 1] + copyArray[middleIndex]) / 2.0;
  }
}

/**
 * Поиск индекса в массиве объектов
 * @param array — массив
 * @param predicate — функция обратного вызова для поиска элемента
 * @returns индекс первого подходящего элемента или -1, если не найден
 */
export function findIndex<T = unknown>(array: T[], predicate: CallableFunction): number {
  const copyArray = ArrayDirect(array);

  for (let i = 0; i < copyArray.length; i ++) {
    if (predicate(copyArray[i])) {
      return i;
    }
  }

  return OptReal(-1);
}

/**
 * Преобразует массив значений в массив чисел, отбрасывая неопределённые/нечисловые
 * @param v — массив значений
 * @returns массив number (только успешно распарсенные элементы)
 */
export function parseNumbers(v: unknown[]): number[] {
  if (!smartHR.lib.type.isArray(v)) {
    return [];
  }

  return ArraySelect<number>(ArrayExtract(v, "OptInt(This)"), "This !== undefined");
}
