import { SpxmlUnibridgeConfig } from "./xml";

/* eslint-disable max-len */
interface SpxmlUnibridgeConfigDocument extends XmlDocument {
    TopElem: XmlElem<XmlTopElem> & SpxmlUnibridgeConfig;
}

/**
 * Возвращает текущее имя БД (SQL)
 * @returns
 */
export function getDefaultDbName(): string {
  const xmlSettings = OpenDocFromStr(LoadFileText(AppDirectoryPath() + "\\\\spxml_unibridge_config.xml")) as SpxmlUnibridgeConfigDocument;
  return xmlSettings.TopElem.appSettings.GetChildByAttrValue("key", "Database").OptAttrValue("value");
}
