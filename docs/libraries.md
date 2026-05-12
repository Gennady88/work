# Документация функций src/libraries (полный список)


## src/libraries/access.ts

```ts
/**
 * Функция check.
 * @param verifiableEntity — `unknown`
 * @param userId — `number`
 * @returns см. сигнатуру/реализацию
 */
export function check(verifiableEntity: unknown, userId: number);
```

```ts
/**
 * Функция filterArray.
 * @param entityArray — `unknown[]`
 * @param userId — `number`
 * @param primaryKey? — `string`
 * @returns см. сигнатуру/реализацию
 */
export function filterArray(entityArray: unknown[], userId: number, primaryKey?: string);
```

```ts
/**
 * Функция checkUserRoleAccess.
 * @param userId — `number`
 * @param categoryArray — `string[]`
 * @param userDocument? — `CollaboratorDocument`
 * @returns см. сигнатуру/реализацию
 */
export function checkUserRoleAccess(userId: number, categoryArray: string[], userDocument?: CollaboratorDocument);
```

```ts
/**
 * Проверяет права доступа к объекту по категории
 * @param userId — `number`
 * @param objectId — `number`
 * @returns см. сигнатуру/реализацию
 */
export function checkObjectRoleAccess(userId: number, objectId: number);
```


## src/libraries/agent.ts

```ts
/**
 * очищает параметры агента
 * @param agentId — `number`
 * @param paramName? — `string`
 * @returns см. сигнатуру/реализацию
 */
export function resetParams(agentId: number, paramName?: string);
```


## src/libraries/array.ts

```ts
/**
 * Функция forEach.
 * @param array — `unknown[]`
 * @param func — `CallableFunction`
 * @returns см. сигнатуру/реализацию
 */
export function forEach(array: unknown[], func: CallableFunction);
```

```ts
/**
 * Преобразует данные по правилу.
 * @param array — `unknown[]`
 * @param func — `CallableFunction`
 * @returns см. сигнатуру/реализацию
 */
export function map(array: unknown[], func: CallableFunction);
```

```ts
/**
 * Функция keys.
 * @param array — `unknown[]`
 * @returns см. сигнатуру/реализацию
 */
export function keys(array: unknown[]);
```

```ts
/**
 * Функция pop.
 * @param array — `unknown[]`
 * @returns см. сигнатуру/реализацию
 */
export function pop(array: unknown[]);
```

```ts
/**
 * Функция reverse.
 * @param array — `unknown[]`
 * @returns см. сигнатуру/реализацию
 */
export function reverse(array: unknown[]);
```

```ts
/**
 * Функция concat.
 * @param arrayList — `unknown[][]`
 * @returns см. сигнатуру/реализацию
 */
export function concat(arrayList: unknown[][]);
```

```ts
/**
 * Возвращает медиану по полю
 * @param array — `number[]`
 * @param expression = "This" — `unknown`
 * @returns `number`
 */
export function median(array: number[], expression = "This");
```

```ts
/**
 * Разбирает входные данные в структуру/тип.
 * @param v — `unknown[]`
 * @returns `number[]`
 */
export function parseNumbers(v: unknown[]);
```


## src/libraries/auth.ts

```ts
/**
 * Получает значение/формирует представление.
 * @param Request — `Request`
 * @returns см. сигнатуру/реализацию
 */
export function getAuthData(Request: Request);
```

```ts
/**
 * Функция authenticate.
 * @param req — `Request`
 * @returns см. сигнатуру/реализацию
 */
export function authenticate(req: Request);
```

```ts
/**
 * Получает значение/формирует представление.
 * @param appId — `string`
 * @returns см. сигнатуру/реализацию
 */
export function getApplicationDocument(appId: string);
```


## src/libraries/cache.ts

```ts
/**
 * Получает значение/формирует представление.
 * @param cacheCode — `string`
 * @param propertyName — `string | number`
 * @returns см. сигнатуру/реализацию
 */
export function getProperty(cacheCode: string, propertyName: string | number);
```

```ts
/**
 * Удаляет сущность/запись.
 * @param cacheCode — `string`
 * @param propertyName — `string | number`
 * @returns см. сигнатуру/реализацию
 */
export function removeProperty(cacheCode: string, propertyName: string | number);
```

```ts
/**
 * Удаляет сущность/запись.
 * @param cacheCode — `string`
 * @returns см. сигнатуру/реализацию
 */
export function remove(cacheCode: string);
```

```ts
/**
 * Получает значение/формирует представление.
 * @param cacheCode — `string`
 * @returns см. сигнатуру/реализацию
 */
export function get(cacheCode: string);
```


## src/libraries/code.ts

```ts
/**
 * Выполняет код и возвращает результат. В случае ошибки, вернет текст ошибки
 * @param code — `string`
 * @param deps — `Object`
 * @returns `string`
 */
export function evalCode(code: string, deps: Object);
```


## src/libraries/config.ts

```ts
/**
 * Получает значение/формирует представление.
 * @returns см. сигнатуру/реализацию
 */
export function getServerType();
```


## src/libraries/date.ts

```ts
/**
 * Сдвигает дату на указанное количество дней
 * @param date — `Date`
 * @param value — `number`
 * @returns `Date`
 */
export function dayOffset(date: Date, value: number);
```

```ts
/**
 * Возвращает разницу дат в днях
 * @param startDate — `Date`
 * @param endDate — `Date`
 * @returns `number`
 */
export function daysDiff(startDate: Date, endDate: Date);
```

```ts
/**
 * Возвращает строку с периодом дат в читаемом виде
 * @param start_date — `Date`
 * @param finish_date — `Date`
 * @returns `string`
 */
export function readableFormat(start_date: Date, finish_date: Date);
```

```ts
/**
 * Получает значение/формирует представление.
 * @param timeZone — `string`
 * @returns `number`
 */
export function getTimeZoneOffset(timeZone: string);
```

```ts
/**
 * Получает значение/формирует представление.
 * @param date — `Date`
 * @returns `string`
 */
export function getTimeZone(date: Date);
```

```ts
/**
 * Функция dateUTC.
 * @param date — `Date`
 * @returns `Date`
 */
export function dateUTC(date: Date);
```

```ts
/**
 * Функция changeTimeZone.
 * @param date — `Date`
 * @param timeZone — `string`
 * @returns `Date`
 */
export function changeTimeZone(date: Date, timeZone: string);
```

```ts
/**
 * Проверяет является ли дата субблотой или воскресеньем
 * @param date — `Date`
 * @returns `boolean`
 */
export function isWeekend(date: Date);
```


## src/libraries/db.ts

```ts
/**
 * Возвращает текущее имя БД (SQL)
 * @returns `string`
 */
export function getDefaultDbName();
```


## src/libraries/excel.ts

```ts
/**
 * Возвращает название ячейки по координатам.
 * @param x — `number`
 * @param y — `number`
 * @returns `string`
 */
export function getCellName(x: number, y: number);
```

```ts
/**
 * Добавляет заголовок в таблицу
 * @param worksheet — `Websoft.Office.Excel.Worksheet`
 * @param fields — `ExcelCellObject[] = []`
 * @returns см. сигнатуру/реализацию
 */
export function addHeader(
  worksheet: Websoft.Office.Excel.Worksheet,
  fields: ExcelCellObject[] = []
);
```

```ts
/**
 * Создает Excel документ
 * @returns `Websoft.Office.Excel.Document`
 */
export function createFile();
```

```ts
/**
 * Возвращает бинарные данные Excel документа
 * @param excelDocument — `Websoft.Office.Excel.Document`
 * @returns `string`
 */
export function getFileBinary(excelDocument: Websoft.Office.Excel.Document);
```


## src/libraries/file.ts

```ts
/**
 * @param fileNameOrExt
 * @param fileNameOrExt — `string`
 * @returns см. сигнатуру/реализацию
 */
export function guessType(fileNameOrExt: string);
```

```ts
/**
 * Проверяет подходит ли формат файла под нужные форматы
 * @param fileType — `Object`
 * @param exts — `string[]`
 * @returns `boolean`
 */
export function isTypeSupport(fileType: Object, exts: string[]);
```

```ts
/**
 * Возвращает поддерживаемые форматы файлов для загрузки на сервер.
 * @returns `string[]`
 */
export function getSupportedExts();
```

```ts
/**
 * Читает файл построчно
 * @param url — `string`
 * @returns `string[]`
 */
export function readAllLines(url: string);
```

```ts
/**
 * Удаление ресурса базы
 * @param objectId — `number`
 * @returns `void`
 */
export function deleteFile(objectId: number);
```

```ts
/**
 * Пытается прочитать содержимое заблокированного файла из url.
 * @param url — `string`
 * @returns `string`
 */
export function readLockFile(url: string);
```

```ts
/**
 * Берет файл по url и сохраняет по указанному пути
 * @param fileUrl — `string`
 * @param targetPath — `string`
 * @returns `void`
 */
export function copyFile(fileUrl: string, targetPath: string);
```

```ts
/**
 * Обновляет сущность/запись.
 * @param resourceDocument — `ResourceDocument`
 * @param data — `string`
 * @param filename — `string`
 * @returns см. сигнатуру/реализацию
 */
export function updateResource(resourceDocument: ResourceDocument, data: string, filename: string);
```

```ts
/**
 * Получает значение/формирует представление.
 * @param resourceId — `number`
 * @returns см. сигнатуру/реализацию
 */
export function getResourceInBase64Format(resourceId: number);
```

```ts
/**
 * Получает значение/формирует представление.
 * @param resourceId — `number`
 * @returns см. сигнатуру/реализацию
 */
export function getResourceBinaryData(resourceId: number);
```

```ts
/**
 * Возвращает путь до файла из ресурса базы
 * @param fileDocId — `number`
 * @returns см. сигнатуру/реализацию
 */
export function getPath(fileDocId: number);
```


## src/libraries/format.ts

```ts
/**
 * @param value
 * @param value — `number`
 * @param array — `string[]`
 * @returns `string`
 */
export function getDeclension(value: number, array: string[]);
```

```ts
/**
 * Преобразует дату в SQL формат
 * @param date — `Date`
 * @returns `string`
 */
export function getSqlDate(date: Date);
```

```ts
/**
 * Разбирает входные данные в структуру/тип.
 * @param sortParam — `string`
 * @returns `string`
 */
export function parseSortParam(sortParam: string);
```

```ts
/**
 * Разбирает входные данные в структуру/тип.
 * @param fieldParam — `string`
 * @returns `string`
 */
export function parseFieldParam(fieldParam: string);
```

```ts
/**
 * Разбирает входные данные в структуру/тип.
 * @param searchParam — `string`
 * @param isObject — `boolean`
 * @param schema — `{}`
 * @returns `string`
 */
export function parseSearchParam(searchParam: string, isObject: boolean, schema: {});
```

```ts
/**
 * Преобразует строку в формат для поиска SQL.
 * @param string — `string`
 * @returns `string`
 */
export function getSqlSearchValue(string: string);
```


## src/libraries/log.ts

```ts
/**
 * Получает значение/формирует представление.
 * @param name = "xhttp" — `unknown`
 * @param date = CurDate — `unknown`
 * @param baseUrl = "x-local — `//Logs/"`
 * @returns `string`
 */
export function getLogPath(name = "xhttp", date = CurDate, baseUrl = "x-local://Logs/");
```


## src/libraries/math.ts

```ts
/**
 * Функция ceil.
 * @param realNumber — `number`
 * @returns см. сигнатуру/реализацию
 */
export function ceil(realNumber: number);
```

```ts
/**
 * Функция floor.
 * @param realNumber — `number`
 * @returns см. сигнатуру/реализацию
 */
export function floor(realNumber: number);
```


## src/libraries/migrator.ts

```ts
/**
 * Функция init.
 * @returns см. сигнатуру/реализацию
 */
export function init();
```

```ts
/**
 * Получение последнего миграционного лога
 * @returns см. сигнатуру/реализацию
 */
export function getLatestLog();
```


## src/libraries/object.ts

```ts
/**
 * Функция values.
 * @param obj — `Object`
 * @returns см. сигнатуру/реализацию
 */
export function values(obj: Object);
```

```ts
/**
 * Функция entries.
 * @param obj — `Object`
 * @returns см. сигнатуру/реализацию
 */
export function entries(obj: Object);
```


## src/libraries/query.ts

```ts
/**
 * Получает значение/формирует представление.
 * @param catalog — `string`
 * @param propertyName — `string`
 * @param propertyValue — `unknown`
 * @returns `number | null`
 */
export function getItemIdByKey(
  catalog: string,
  propertyName: string,
  propertyValue: unknown
);
```

```ts
/**
 * Функция execute.
 * @param sql — `string`
 * @param limit — `number`
 * @param offset — `number`
 * @param sort? — `string`
 * @returns см. сигнатуру/реализацию
 */
export function execute(
  sql: string,
  limit: number,
  offset: number,
  sort?: string
);
```

```ts
/**
 * Функция range.
 * @param recordSet — `ADODB.Recordset`
 * @param limit = 20 — `unknown`
 * @param offset = 0 — `unknown`
 * @returns см. сигнатуру/реализацию
 */
export function range(
  recordSet: ADODB.Recordset,
  limit = 20,
  offset = 0
);
```


## src/libraries/request.ts

```ts
/**
 * Получает значение/формирует представление.
 * @param req — `Request`
 * @param name — `string`
 * @returns `string | null`
 */
export function getHeader(req: Request, name: string);
```

```ts
/**
 * Функция cors.
 * @param Request — `Request`
 * @returns `void`
 */
export function cors(Request: Request);
```

```ts
/**
 * парсит HTTP заголовок RAnge и возвращает массив запрашиваемых частей
 * @param str — `string`
 * @param fileLength — `number`
 * @returns `number[][]`
 */
export function parseRangeHeader(str: string, fileLength: number);
```


## src/libraries/response.ts

```ts
/**
 * Подготовка объекта для ответа сервера
 * @param text — `string`
 * @param code — `number`
 * @param message = "" — `unknown`
 * @returns см. сигнатуру/реализацию
 */
export function prepareError(text: string, code: number, message = "");
```

```ts
/**
 * Подготовка объекта для ответа сервера
 * @param req — `Request`
 * @param res — `Response`
 * @param executionResult — `string`
 * @returns см. сигнатуру/реализацию
 */
export function prepare(req: Request, res: Response, executionResult: string);
```

```ts
/**
 * Отправка файла в объекте Response
 * @param data — `string`
 * @param req — `Request`
 * @param res — `Response`
 * @param fileName — `string`
 * @returns см. сигнатуру/реализацию
 */
export function sendFile(data: string, req: Request, res: Response, fileName: string);
```

```ts
/**
 * Отправка файла в объекте Response
 * @param res — `Response`
 * @param fileUrl — `string`
 * @param data — `string`
 * @returns см. сигнатуру/реализацию
 */
export function file(res: Response, fileUrl: string, data: string);
```

```ts
/**
 * Отправляем на клиент содержимое файла
 * @param content — `string`
 * @param req — `Request`
 * @param contentSize — `number`
 * @returns см. сигнатуру/реализацию
 */
export function sendRawContent(content: string, req: Request, contentSize: number);
```

```ts
/**
 * Отправляем на клиент часть содержимого файла, согласно запрашиваемой части в заголовке Range.
 * @param content — `string`
 * @param req — `Request`
 * @param contentSize — `number`
 * @param parts — `number[][]`
 * @returns см. сигнатуру/реализацию
 */
export function sendContentPart(content: string, req: Request, contentSize: number, parts: number[][]);
```

```ts
/**
 * Функция abort.
 * @param res — `Response`
 * @param message — `string`
 * @param status = 500 — `unknown`
 * @returns см. сигнатуру/реализацию
 */
export function abort(res: Response, message: string, status = 500);
```

```ts
/**
 * Функция unauthorized.
 * @param res — `Response`
 * @param message — `string = "Необходима авторизация"`
 * @returns см. сигнатуру/реализацию
 */
export function unauthorized(res: Response, message: string = "Необходима авторизация");
```

```ts
/**
 * Функция forbidden.
 * @param res — `Response`
 * @param message — `string`
 * @returns см. сигнатуру/реализацию
 */
export function forbidden(res: Response, message: string);
```

```ts
/**
 * Функция notFound.
 * @param res — `Response`
 * @param message — `string`
 * @returns см. сигнатуру/реализацию
 */
export function notFound(res: Response, message: string);
```

```ts
/**
 * Функция unsupportedMediaType.
 * @param res — `Response`
 * @param message — `string`
 * @returns см. сигнатуру/реализацию
 */
export function unsupportedMediaType(res: Response, message: string);
```

```ts
/**
 * Функция unprocessableContent.
 * @param res — `Response`
 * @param message — `string`
 * @returns см. сигнатуру/реализацию
 */
export function unprocessableContent(res: Response, message: string);
```


## src/libraries/sql.ts

```ts
/**
 * преобразовывает дату в sql формат
 * @param date — `Date`
 * @returns `string`
 */
export function getDateProc(date: Date);
```

```ts
/**
 * Функция date.
 * @param v — `Date | string`
 * @returns см. сигнатуру/реализацию
 */
export function date(v: Date | string);
```

```ts
/**
 * Функция convertOrderBy.
 * @param orderby — `string`
 * @returns см. сигнатуру/реализацию
 */
export function convertOrderBy(orderby: string);
```

```ts
/**
 * Функция execNonQuery.
 * @param sql — `string`
 * @param options? — `{
    timeout: number
  }`
 * @returns см. сигнатуру/реализацию
 */
export function execNonQuery(
  sql: string,
  options?: {
    timeout: number
  }
);
```


## src/libraries/swagger.ts

```ts
/**
 * Функция init.
 * @returns см. сигнатуру/реализацию
 */
export function init();
```

```ts
/**
 * Получает значение/формирует представление.
 * @returns см. сигнатуру/реализацию
 */
export function getSwaggerHashsum();
```


## src/libraries/type.ts

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is unknown[]`
 */
export function isArray(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is Binary`
 */
export function isBinary(v: unknown);
```

```ts
/**
 * Проверяет значение на дату
 * @param v — `unknown`
 * @returns `v is Date`
 */
export function isDate(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is object`
 */
export function isDef(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is number`
 */
export function isInt(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is undefined | null | ""`
 */
export function isNull(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is number`
 */
export function isNumber(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is Object`
 */
export function isObject(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is number`
 */
export function isReal(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is string`
 */
export function isString(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is ""`
 */
export function isStringEmpty(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is undefined | null`
 */
export function isUndef(v: unknown);
```

```ts
/**
 * @param entity
 * @param entity — `unknown`
 * @param getRValue = false — `unknown`
 * @returns `string`
 */
export function entityType(entity: unknown, getRValue = false);
```

```ts
/**
 * Возвращает примитивное значение
 * @param value — `unknown`
 * @returns `unknown`
 */
export function getValue(value: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is XmlMultiElem<unknown>`
 */
export function isXmlElem(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is boolean`
 */
export function isBoolean(v: unknown);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param v — `unknown`
 * @returns `v is (number | boolean | string | undefined | null)`
 */
export function isPrimitive(v: unknown);
```


## src/libraries/url.ts

```ts
/**
 * Разбирает входные данные в структуру/тип.
 * @param req — `Request`
 * @returns `Object`
 */
export function parse(req: Request);
```

```ts
/**
 * Получает значение/формирует представление.
 * @param objectId — `number`
 * @returns см. сигнатуру/реализацию
 */
export function getFileUrl(objectId: number);
```

```ts
/**
 * Функция patternToRegExpObject.
 * @param pattern — `string`
 * @param baseUrl — `string`
 * @returns см. сигнатуру/реализацию
 */
export function patternToRegExpObject(pattern: string, baseUrl: string);
```

```ts
/**
 * Получает значение/формирует представление.
 * @param routes — `Route[]`
 * @param urlPath — `string`
 * @param requestMethod — `string`
 * @returns `null | Object`
 */
export function getRouteObject(routes: Route[], urlPath: string, requestMethod: string);
```


## src/libraries/validator.ts

```ts
/**
 * Разбирает входные данные в структуру/тип.
 * @param req — `Request`
 * @param scheme — `RouteParameters`
 * @returns см. сигнатуру/реализацию
 */
export function parse(
  req: Request,
  scheme: RouteParameters
);
```

```ts
/**
 * Проверяет условие и возвращает булево.
 * @param startDate — `Date = CurDate`
 * @param finishDate — `Date = CurDate`
 * @returns см. сигнатуру/реализацию
 */
export function isCurrentDateInRange(startDate: Date = CurDate, finishDate: Date = CurDate);
```

```ts
/**
 * Проверка на включение сотрудника в группу
 * @param personId — `number`
 * @param groupID — `number`
 * @returns `boolean`
 */
export function isUserInGroup(personId: number, groupID: number);
```


## src/libraries/xml.ts

```ts
/**
 * Разбирает входные данные в структуру/тип.
 * @param url — `string`
 * @returns см. сигнатуру/реализацию
 */
export function parseUrl(url: string);
```
