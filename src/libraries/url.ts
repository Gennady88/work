import { smartHR, Route, PatternObject } from "@typings/smartHR";


export function parse(req: Request): Object {
  const path = req.UrlPath;
  const regexp = tools_web.reg_exp_init();
  regexp.Global = true;
  regexp.IgnoreCase = true;
  regexp.Pattern = "/smartHR/api/[/]?(swagger\\.json|[a-zA-Z_]*)?[/]?(.*)";

  const matches = regexp.Execute(path);

  let handler;
  let func;
  let objectId;
  let objectCode;

  if (matches.Count > 0) {
    const fullMatch = matches.Item(0);

    if (fullMatch != undefined) {
      handler = fullMatch.SubMatches(0);
      func = fullMatch.SubMatches(1);
      objectId = OptInt(fullMatch.SubMatches(2), null);
      objectCode = String(fullMatch.SubMatches(2));
    }
  }

  return {
    handler: handler,
    func: func,
    objectId: objectId,
    objectCode: objectCode
  };
}

export function getFileUrl(objectId: number) {
  objectId = OptInt(objectId);

  return (smartHR.lib.type.isNull(objectId) ? null : `/download_file.html?file_id=${objectId}`);
}

export function patternToRegExpObject(pattern: string, baseUrl: string) {
  const result: PatternObject = {
    regexp: "",
    keys: []
  };

  let regExpString = baseUrl;
  const patternParts = pattern.split("/");
  let patternPart;
  let modificator

  for (patternPart in patternParts) {
    if (StrBegins(patternPart, ":", false)) {
      modificator = (StrEnds(patternPart, "?") ? "?" : "");
      regExpString += "(?:/((?:[^/]+?)))" + modificator;

      result.keys.push({
        name: StrReplace(StrRightRangePos(patternPart, 1), "?", ""),
        modifier: modificator
      });
    } else {
      if (patternPart != "") {
        // eslint-disable-next-line no-useless-escape
        regExpString += "\/" + patternPart;
      }
    }
  }
  // eslint-disable-next-line max-len, no-useless-escape
  regExpString = "(?:" + regExpString + "[/]?$)|(?:" + regExpString + "[/][?]([^/]+)$)|(?:" + regExpString + "[\?]([^/]+)?$)";
  result.regexp += regExpString;

  return result;
}

export function getRouteObject(routes: Route[], urlPath: string, requestMethod: string): null | Object {
  const oAssembly = tools.dotnet_host.Object.GetAssembly("WebSoft.RegExp.dll");
  const regexp = oAssembly.CreateClassObject<Websoft.RegExp.RegExp>("Websoft.RegExp.RegExp");
  regexp.Global = true;
  regexp.IgnoreCase = true;
  let route;
  let matches;
  let fullMatch;
  let params;
  let index;
  let keys;

  routes = ArraySelectAll(routes);

  for (let i = 0; i < routes.length; i++) {
    route = routes[i];
    regexp.Pattern = route.regexp_object.regexp;

    matches = regexp.Execute(urlPath);

    if (matches.Count === 0 || route.method !== requestMethod) {
      continue;
    }

    fullMatch = matches.Item(0);
    params = {} as Object;

    keys = route.regexp_object.keys;

    for (index = 0; index < keys.length; index++) {
      params.SetProperty(keys[index].name, fullMatch.SubMatches(index));
    }

    return {
      route: route,
      params: params,
      requestParams: route.config.GetOptProperty("params")
    };
  }

  return null;
}
