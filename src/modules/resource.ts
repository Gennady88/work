import { smartHR } from "@typings/smartHR";
import { resourceObject, FileSourceModule } from "@typings/smartHR/modules";

export function getObjectFiles(objectId: number, objectDoc?: XmlDocument) {
  objectId = OptInt(objectId, null);
  if (smartHR.lib.type.isNull(objectId)) {
    throw new Error("Не передан id объекта")
  }

  if (smartHR.lib.type.isNull(objectDoc) || smartHR.lib.type.entityType(objectDoc) != "XmDoc") {
    objectDoc = tools.open_doc(objectId);
    if (smartHR.lib.type.isNull(objectDoc)) {
      throw new Error("Не удалось открыть карточку объекта");
    }
  }

  const objectTopElem = objectDoc.TopElem;
  if (smartHR.lib.type.isNull(ArrayOptFirstElem(objectTopElem as XmlMultiElem<XmlTopElem>))) {
    return [];
  }

  const objectFilesId = ArrayMerge(objectTopElem.OptChild("files") as XmlMultiElem<unknown>[], "This.file_id", ",");

  if (smartHR.lib.type.isNull(objectFilesId)) {
    return [];
  }

  const query = `sql:
    DECLARE @object_ids VARCHAR(4000) = ${SqlLiteral(objectFilesId)};
    SELECT
      [t0].[id]
      ,[t0].[code]
      ,[t0].[name]
      ,[t0].[type]
      ,[t0].[resource_type_id]
      ,[t0].[allow_download]
      ,[t0].[allow_search]
      ,[t0].[file_name]
      ,'/download_file.html?file_id=' + CAST(id AS VARCHAR) AS [file_url]
      ,[t0].[size]
      ,[t0].[person_id]
      ,[t0].[person_fullname]
    FROM [resources] AS [t0]
      INNER JOIN (SELECT [Items] FROM Split(@object_ids, ',')) AS [t1] ON [t0].[id] = [t1].[Items]
  `;

  return ArraySelectAll(tools.xquery(query));
}

export function obtain(resourceCode: string): ResourceDocument {
  const resourceId = smartHR.lib.query.getItemIdByKey("recource", "code", resourceCode);
  let resourceDocument;

  if (smartHR.lib.type.isNull(resourceId)) {
    resourceDocument = tools.new_doc_by_name<ResourceDocument>("resource");
    resourceDocument.BindToDb();

    return resourceDocument;
  } else {
    resourceDocument = tools.open_doc<ResourceDocument>(resourceId);

    return resourceDocument;
  }
}

export function create(userId: number, fileData: string, fileName: string, forceCreate = false): resourceObject {
  const checksum = Md5Hex(fileData);
  const resourceQuery = smartHR.lib.query.getItemIdByKey("resource", "checksum", checksum);

  if (!smartHR.lib.type.isNull(resourceQuery) && !forceCreate) {
    throw new Error("Данный файл уже был загружен ранее");
  }

  const resourceDocument: ResourceDocument = tools.new_doc_by_name("resource");
  resourceDocument.BindToDb();
  const resourceTopElem = resourceDocument.TopElem;

  if (smartHR.lib.type.isNull(userId)) {
    resourceTopElem.person_id.Value = userId;
    tools.common_filling("collaborator", resourceTopElem, userId);
  }

  const fileSize = StrLen(fileData);
  resourceTopElem.name.Value = resourceTopElem.file_name.Value = fileName;
  resourceTopElem.put_str(fileData, fileName, undefined);
  resourceTopElem.checksum.Value = checksum;
  resourceDocument.Save();

  return {
    id: resourceDocument.DocID,
    url: smartHR.lib.url.getFileUrl(resourceDocument.DocID),
    name: fileName,
    size: fileSize,
    hash: checksum
  };
}

/**
 * Возвращает путь до файла в файловой системе
 * @param resourceId - ID ресурса базы
 * @returns URL файла
 */
export function getResourceFileUrl(resourceId: number): string {
  const resourceDocument = tools.open_doc<ResourceDocument>(resourceId);
  const resourceTopElem = resourceDocument.TopElem;

  const fileSourceDoc: FileSourceDocument = tools.get_doc_by_key("file_source", "id", resourceTopElem.file_source);
  const teFileSource = fileSourceDoc.TopElem;
  const fs = OpenCodeLib<FileSourceModule>(`x-local://wtv/${teFileSource.url}`);
  return fs.getFileUrl(resourceTopElem.file_url.Value);
}
