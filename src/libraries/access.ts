import { smartHR } from "@typings/smartHR";

export function check(verifiableEntity: unknown, userId: number) {
  userId = OptInt(userId, null);
  if (verifiableEntity == undefined && userId == null) {
    throw new Error("Не переданы обязательные аргументы для проверки доступа");
  }

  const type = smartHR.lib.type.entityType(verifiableEntity);
  if (type != "XmlDoc" && type != "XmlElem" && type != "integer") {
    throw new Error(`Проверить доступ по аргументу с типом "${type}" невозможно`);
  }

  let topElem;
  switch (type) {
    case "XmlDoc":
      topElem = (verifiableEntity as XmlDocument).TopElem;
      break;
    case "XmlElem":
      topElem = verifiableEntity;
      break;
    case "integer":
      topElem = OpenDoc(UrlFromDocID(verifiableEntity as number), "form=x-local://wtv/wtv_form_doc_access.xmd;ignore-top-elem-name=1").TopElem;
      break;
  }

  return tools_web.check_access((topElem as XmlTopElem), userId, null, null);
}

export function filterArray(entityArray: unknown[], userId: number, primaryKey?: string) {
  if (!IsArray(entityArray)) {
    throw new Error("Переданный аргумент не является массивом");
  }

  userId = OptInt(userId, null);
  if (userId == null) {
    throw new Error("Не передан ID пользователя по которому осуществляется проверка доступов");
  }

  let _entity;
  let _entityType;
  let _entityCheckValue;

  const filteredArray = [];

  for (let i = 0; i < entityArray.length; i++) {
    _entity = entityArray[i];
    try {
      _entityType = smartHR.lib.type.entityType(_entity);
      if (_entityType == "SqlRow" || _entityType == "XqueryRow") {
        _entityCheckValue = (_entity as Object)[primaryKey ? primaryKey : "id"];
      } else if (_entityType == "object" || _entityType == "JsObject") {
        _entityCheckValue = RValue(_entity.GetOptProperty(primaryKey, { Value: null }));
      } else {
        _entityCheckValue = _entity;
      }

      if (check(_entityCheckValue, userId)) {
        filteredArray.push(_entity);
      }
    } catch (error) {
      smartHR.lib.log.write(`При филтрации массива произошла ошибка: ${error}`)
    }
  }

  return filteredArray;
}

export function checkUserRoleAccess(userId: number, categoryArray: string[], userDocument?: CollaboratorDocument) {
  userId = OptInt(userId, null);
  if (userId == null) {
    throw new Error("Не передан идентификатор пользователя");
  }

  if (smartHR.lib.type.isNull(userDocument)) {
    userDocument = tools.open_doc(userId);
  }

  if (userDocument == undefined) {
    return false;
  }

  let category;

  categoryArray = ArrayExtract(categoryArray, "StrLowerCase(RValue(This))");

  for (category in userDocument.TopElem.category_id) {
    if (categoryArray.indexOf(StrLowerCase(category)) !== -1) {
      return true;
    }
  }

  return false;
}

/**
 * Проверяет права доступа к объекту по категории
 * @param userId ID пользователя по которому проверяем права доступа
 * @param objectId ID объекта
 */
export function checkObjectRoleAccess(userId: number, objectId: number) {
  userId = OptInt(userId, null);
  if (userId == null) {
    throw new Error("Не передан идентификатор пользователя");
  }

  objectId = OptInt(objectId, null);
  if (objectId == null) {
    throw new Error("не передан идентификатор объекта");
  }

  const objectDocument = tools.open_doc(objectId);
  if (objectDocument == undefined) {
    throw new Error("Карточка объекта повреждена")
  }
  const objectTopElem = objectDocument.TopElem;

  if (!objectTopElem.role_id.HasValue) {
    return true;
  }

  const objectMergerRoles = ArrayMerge(objectTopElem.role_id, "This", ",");
  const rolesQuery = `sql:
    WITH [cte0] AS
    (
      SELECT
        [t0].[id]
        ,[t0].[code]
        ,[t0].[parent_role_id]
      FROM [roles] AS [t0]
      WHERE [t0].[id] IN (${objectMergerRoles})
      UNION ALL
      SELECT
        [t0].[id]
        ,[t0].[code]
        ,[t0].[parent_role_id]
      FROM [roles] AS [t0]
      INNER JOIN [cte0] AS [t1]
        ON [t1].[parent_id] = [t0].[id]
    )
    SELECT DISTINCT
      [t0].[id]
      ,[t0].[code]
      ,[t0].[parent_role_id]
    FROM [cte0] AS [t0]
    WHERE [t0].[code] IS NOT NULL
      AND [t0].[code] != ''
  `;

  const xarrRoles = ArraySelectAll(tools.xquery(rolesQuery));

  if (ArrayOptFirstElem(xarrRoles) == undefined) {
    return true;
  }

  const objectRoleCodes = ArrayExtract(xarrRoles, "code") as string[];

  return checkUserRoleAccess(userId, objectRoleCodes);
}
