import { smartHR } from "@typings/smartHR";

/**
 * @param fileNameOrExt
 * @returns
 */
export function guessType(fileNameOrExt: string) {
  let suffix = StrLowerCase(UrlPathSuffix(fileNameOrExt)?.slice(1));

  if (StrCharCount(suffix) === 0) {
    suffix = StrLowerCase(fileNameOrExt);
  }

  let resourceType;
  let resourceExt;

  for (let i = 0; i < ArrayCount(common.resource_types); i++) {
    resourceType = common.resource_types[i];
    resourceExt = resourceType.ext.Value;

    if (resourceExt.indexOf(suffix) >= 0) {
      return resourceType;
    }
  }

  return {
    id: suffix,
    name: suffix,
    ext: suffix,
    is_media: false
  };
}

/**
 * Проверяет подходит ли формат файла под нужные форматы
 * @param fileType - Объект файла
 * @param exts - Массив расширений
 * @returns
 */
export function isTypeSupport(fileType: Object, exts: string[]): boolean {
  const fileExts = String(fileType.GetOptProperty("ext", "")).split(",");
  let fileExt;

  for (fileExt in fileExts) {
    if (exts.indexOf(Trim(fileExt)) > 0) {
      return true;
    }
  }

  return false;
}
/**
 * Возвращает поддерживаемые форматы файлов для загрузки на сервер.
 * @returns массив строк
 */
export function getSupportedExts(): string[] {
  return ["docx", "doc", "xls", "xlsx", "pptx", "ppt", "pdf", "png", "jpeg", "jpg", "txt", "zip"];
}

/**
 * Читает файл построчно
 * @param url - url до файла
 * @returns Массив строк
 */
export function readAllLines(url: string): string[] {
  const fileStream = new FileStream(url);
  const lines = [];
  let str = undefined;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    str = fileStream.ReadLine();

    if (str === undefined) {
      break;
    }

    lines.push(str);
  }

  return lines;
}

/**
 * Удаление ресурса базы
 * @param objectId - id карточки
 */
export function deleteFile(objectId: number): void {
  const objectDoc: XmlDocument = tools.open_doc(objectId);

  if (smartHR.lib.type.isNull(objectDoc)) {
    throw new Error("Не найдена карточка ресурса");
  }

  if (objectDoc.TopElem.Name != "resource") {
    throw new Error("Объект не является ресурсом базы");
  }

  DeleteDoc(UrlFromDocID(objectId));
}

/**
 * Пытается прочитать содержимое заблокированного файла из url.
 * @param {string} url - Url до файла
 * @returns
 */
export function readLockFile(url: string): string {
  const attempsNum = 200;

  for (let i = 0; i < attempsNum; i++) {
    if (FileIsBusy(url)) {
      if (i === attempsNum - 1) {
        throw new Error("Файл открыт в другой программе");
      }

      Sleep(150);
      continue;
    }

    return LoadFileData(UrlToFilePath(url));
  }
}

/**
 * Берет файл по url и сохраняет по указанному пути
 * Удобно использовать при сохранении файлов из БД (blobs)
 * @param fileUrl Url к файлу источнику
 * @param targetPath Путь куда нужно сохранять
 */
export function copyFile(fileUrl: string, targetPath: string): void {
  const binaryData = new Binary;
  binaryData.LoadFromUrl(fileUrl);
  binaryData.PutToUrl(FilePathToUrl(targetPath));
}

interface FileSourceModule extends XmlDocument {
  getFileUrl(url: string): string;
}

export function updateResource(resourceDocument: ResourceDocument, data: string, filename: string) {
  const checksum = Md5Hex(data);

  if (resourceDocument.TopElem.checksum.Value === checksum) {
    throw new Error("Данные ресурса базы не изменились");
  }

  if (resourceDocument.TopElem.file_url.Value !== "") {
    try {
      const fileSourceDocument = tools.open_doc<FileSourceDocument>(resourceDocument.TopElem.file_source.Value);

      if (fileSourceDocument === undefined) {
        throw new Error(`Невозможно открыть документ источника ресурса ${resourceDocument.DocID}`);
      }

      const fs = OpenCodeLib<FileSourceModule>("x-local://wtv/" + fileSourceDocument.TopElem.url);
      DeleteFile(fs.getFileUrl(resourceDocument.TopElem.file_url));
    } catch (error) {
      smartHR.lib.log.error(`Не удалось удалить предыдущий файл ${resourceDocument.TopElem.file_url.Value}, прикрепленный к ресурсу базы:\n${error}`);
    }
  }

  resourceDocument.TopElem.name.Value = filename;
  resourceDocument.TopElem.file_name.Value = filename;
  resourceDocument.TopElem.put_str(data, filename, null);
  resourceDocument.TopElem.checksum.Value = checksum;
  resourceDocument.Save();

  smartHR.lib.log.info(`Обновлен ресурс ${resourceDocument.DocID}`);
}

export function getResourceInBase64Format(resourceId: number) {
  const fileSourceDoc = tools.get_doc_by_key<FileSourceDocument>("file_source", "code", "file_system");

  if (smartHR.lib.type.isNull(fileSourceDoc)) {
    throw new Error("Отсутствует источник файлов");
  }

  const resourceDoc = tools.open_doc<ResourceDocument>(resourceId);
  const fs = OpenCodeLib<FileSourceModule>("x-local://wtv/" + fileSourceDoc.TopElem.url);

  const data = LoadUrlData(fs.getFileUrl(resourceDoc.TopElem.file_url));

  return Base64Encode(data);
}

export function getResourceBinaryData(resourceId: number) {
  const fileSourceDoc = tools.get_doc_by_key<FileSourceDocument>("file_source", "code", "file_system");

  if (smartHR.lib.type.isNull(fileSourceDoc)) {
    throw new Error("Отсутствует источник файлов");
  }

  const resourceDoc = tools.open_doc<ResourceDocument>(resourceId);
  const fs = OpenCodeLib<FileSourceModule>("x-local://wtv/" + fileSourceDoc.TopElem.url);

  return LoadUrlData(fs.getFileUrl(resourceDoc.TopElem.file_url))
}

/**
 * Возвращает путь до файла из ресурса базы
 * @param fileDocId - id ресурса базы
 */
export function getPath(fileDocId: number) {
  const doc: ResourceDocument = tools.open_doc(fileDocId);
  const fileSource: FileSourceDocument = tools.open_doc(doc.TopElem.file_source.Value);
  const filePath = fileSource.TopElem.wvars.ObtainChildByKey("file_system.path").value.Value;

  return `${filePath}\\${doc.TopElem.file_url}`;
}
