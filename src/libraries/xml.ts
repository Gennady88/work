export interface SpxmlUnibridgeConfig {
  appSettings: XmlMultiElem<XmlElem<unknown>>;
}

export function parseUrl(url: string) {
  let path = UrlToFilePath(url)

  if (StrEnds(path, "\\")) {
    path = StrLeftCharRange(path, path.length - 1);
  }

  const configXml = OpenDocFromStr(LoadFileText(path)).TopElem as unknown as SpxmlUnibridgeConfig;
  const appSettings = configXml.appSettings;

  let property;
  const config = [];
  for (let i = 0; i < ArrayCount(appSettings); i++) {
    property = appSettings[i];
    config.push({
      key: property.OptAttrValue("key"),
      value: property.OptAttrValue("value")
    });
  }

  return config;
}
