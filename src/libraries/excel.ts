import { ExcelCellObject } from "@typings/smartHR/excel";

/**
 * Возвращает название ячейки по координатам.
 * @param x - Позиция по горизонтали
 * @param y - Позиция по вертикали
 * @returns
 */
export function getCellName(x: number, y: number): string {
  // eslint-disable-next-line @typescript-eslint/no-unused-expressions
  x;
  y++;

  let r;
  let s = "";

  while (x > 0 || s == "") {
    r = x % 26;
    x = x / 26;

    if (s != "" && x == 0) {
      r--;
    }

    s = String.fromCharCode(String("A").charCodeAt(0) + r) + s;
  }

  return s + y;
}

/**
 * Добавляет заголовок в таблицу
 * @param worksheet - Объект листа
 * @param fields - Массив заголовков
 * @param rowNumber - Строка, на которой нужно разместить заголовок
 */
export function addHeader(
  worksheet: Websoft.Office.Excel.Worksheet,
  fields: ExcelCellObject[] = []
) {
  let columnWidth;
  let cell;
  let i;

  for (i = 0; i < fields.length; i++) {
    cell = worksheet.Cells.GetCell(getCellName(i, 0));
    cell.Value = fields[i].title;
    cell.Style.IsBold = true;
    cell.Style.Borders.SetStyle("Medium");

    columnWidth = OptReal(fields[i].GetOptProperty("width"));

    if (columnWidth !== undefined) {
      worksheet.Cells.Columns.GetColumn(i).Width = columnWidth;
    }

    setCellStyle(cell, fields[i].GetOptProperty("style"));
  }
}

function setCellStyle(
  cell: Websoft.Office.Excel.Cell,
  styleProperties: Object | undefined
) {
  if (styleProperties === undefined) {
    return;
  }

  let styleProperty = undefined;
  let stylePropertyName = undefined;
  let stylePropertyValue = undefined;

  for (styleProperty in styleProperties) {
    stylePropertyName = StrLowerCase(styleProperty);
    stylePropertyValue = styleProperties.GetOptProperty(stylePropertyName);

    if (stylePropertyValue == undefined) {
      continue;
    }

    if (stylePropertyName == "number") {
      cell.Style.Number = OptInt(stylePropertyValue, 0);
    }

    if (stylePropertyName == "wrapped") {
      cell.Style.IsTextWrapped = tools_web.is_true(stylePropertyValue);
    }
  }
}

/**
 * Создает Excel документ
 * @returns {Websoft.Office.Excel.Document}
 */
export function createFile(): Websoft.Office.Excel.Document {
  const excelDocument = tools.get_object_assembly("Excel");
  excelDocument.CreateWorkBook();

  return excelDocument;
}

/**
 * Возвращает бинарные данные Excel документа
 * @param excelDocument документ Excel
 * @returns {string}
 */
export function getFileBinary(excelDocument: Websoft.Office.Excel.Document): string {
  const resourceExcelFilePath = UrlToFilePath(ObtainSessionTempFile(".xlsx"));
  excelDocument.SaveAs(resourceExcelFilePath);
  const binaryData = LoadFileData(resourceExcelFilePath);
  DeleteFile(resourceExcelFilePath);
  return binaryData;
}

export type SheetData<T extends unknown[]> = {
  worksheet_name: string;
  rows: T;
};

/**
 * Генерирует Excel файл с одной страницей и возвращает бинарные данные
 * @param data - Массив данных
 * @param fields - Поля строк и их настройки
 * @param options - Опции генерации
 * @returns
 */
export function generate<T extends unknown[]>(
  data: SheetData<T>[],
  fields: ExcelCellObject[],
) {
  const excelDocument = createFile();

  for (let i = 0; i < data.length; i++) {
    if (i > 0) {
      excelDocument.AddWorksheet();
    }
    appendWorksheet(excelDocument.GetWorksheet(i), data[i], fields);
  }

  return excelDocument;
}

function appendWorksheet<T extends unknown[]>(
  ws: Websoft.Office.Excel.Worksheet,
  worksheetData: SheetData<T>,
  fields: ExcelCellObject[]
) {
  const worksheetName = Trim(worksheetData.worksheet_name);

  if (StrCharCount(worksheetName) !== 0) {
    try {
      ws.Name = StrLeftCharRange(worksheetName, 31);
    } catch (_error) {
      //
    }
  }

  addHeader(ws, fields);

  let i = 0;
  let j = 0;
  let cell;
  let style;
  let value;

  for (i = 0; i < worksheetData.rows.length; i++) {
    for (j = 0; j < fields.length; j++) {
      cell = ws.Cells.GetCell(getCellName(j, i+1));
      style = fields[j].GetOptProperty("style");
      setCellStyle(cell, style);

      if (style !== undefined && style.GetOptProperty("number") === 10) {
        value = OptReal(worksheetData.rows[i].GetOptProperty(fields[j].id));

        if (value !== undefined && value > 1.0) {
          cell.Value = value / 100.0;
        } else {
          cell.Value = value;
        }
      } else {
        cell.Value = worksheetData.rows[i].GetOptProperty(fields[j].id);
      }
    }
  }
}
