import { smartHR, Route, RouteParameter } from "@typings/smartHR";

export function init() {
  let templateContent = LoadUrlData("x-local://wt/web/smartHR/server/static/swagger/template.json");
  templateContent = StrReplace(templateContent, "%SMART_HR_API_VERSION%", smartHR.config.version);
  const templateObject = ParseJson<IOpenAPI>(templateContent);
  fillRoutes(templateObject);
  PutUrlData("x-local://wt/web/smartHR/server/static/swagger/swagger.json", "\ufeff" + EncodeJson(templateObject));
  return getSwaggerHashsum();
}

export function getSwaggerHashsum() {
  return Md5Hex(EncodeJson(LoadUrlData("x-local://wt/web/smartHR/server/static/swagger/swagger.json")))
}

interface IOpenAPIPathObject {
  summary: unknown;
  operationId: unknown;
  tags:unknown;
  parameters: IParameter[];
  security: unknown;
  responses: unknown;
}

interface IOpenAPIPath {
  [key: string]: IOpenAPIPathObject;
}

interface IOpenAPI {
  paths: {
    [key: string]: IOpenAPIPath;
  };
}

function fillRoutes(template: IOpenAPI) {
  let i = 0;
  let route;
  let pathObject: IOpenAPIPathObject;
  let summary;
  let method;
  let pattern;
  let requestBodyParameters;
  let requiredParameters;
  let requestBodyObject;
  let requiredParametersSchema;

  for (i = 0; i < smartHR.api.routes.length; i++) {
    route = smartHR.api.routes[i];

    summary = route.config.GetOptProperty("desc", "");
    method = StrLowerCase(route.method);
    pattern = normalizePattern(route.pattern);

    pathObject = {
      summary,
      operationId: StrReplace(pattern, "/", "") + route.config.handler,
      tags: [
        pattern.split("/")[1]
      ],
      parameters: ArrayUnion(getQueryParameters(route), getPathParameters(route.pattern)),
      security: getRouteSecurity(route),
      responses: {
        "200": {
          "$ref": "#/components/response/Ok"
        },
        "500": {
          "$ref": "#/components/response/ServerError"
        },
      }
    };

    if (method != "get" && method != "delete" && method != "head") {
      requestBodyParameters = getRequestBodyParameters(route);

      if (requestBodyParameters.length > 0) {
        requiredParameters = ArraySelectByKey(requestBodyParameters, true, "required");

        requiredParametersSchema = {
          "type": "object",
          "properties": convertRequestBodyToProperties(requestBodyParameters)
        };

        if (requiredParameters.length > 0) {
          requiredParametersSchema.SetProperty("required", ArrayExtractKeys(requiredParameters, "name"));
        }

        requestBodyObject = {
          "description": "Параметры из body",
          "required": requiredParameters.length > 0,
          "content": {
            "application/json": {
              "schema": requiredParametersSchema
            }
          }
        };

        pathObject.SetProperty("requestBody", requestBodyObject);
      }
    }

    if (pathObject.parameters.length > 0) {
      pathObject.responses.SetProperty("400", {
        "$ref": "#/components/responses/BadRequest"
      });
    }

    if (!tools_web.is_true(route.config.GetOptProperty("anonymous"))) {
      pathObject.responses.SetProperty("401", {
        "$ref": "#/components/responses/Unauthorized"
      });
    }

    if (route.config.HasProperty("mode") || route.config.HasProperty("access")) {
      pathObject.responses.SetProperty("403", {
        "$ref": "#/components/responses/Forbidden"
      });
    }

    if (route.config.HasProperty("contentType")) {
      pathObject.responses.SetProperty("415", {
        "$ref": "#/components/responses/UnprocessableEntity"
      });
    }

    if (!template.paths.HasProperty(pattern)) {
      template.paths[pattern] = {}
    }

    template.paths[pattern].SetProperty(method, pathObject);
  }
}

interface ISecurity {
  [key: string]: string[];
}

interface IParameterSchema {
  type: string;
  minimum?: number;
  maximum?: number;
  "default"?: unknown;
}

interface IParameter {
  in: string;
  name: string;
  schema: IParameterSchema;
  required: boolean;
  description?: string;
  example?: unknown;
}

interface IBodyParameter {
  name: string;
  type: string;
  required: boolean;
  items: string | null;
}

function convertPathParameterType(name: string) {
  const ln = StrLowerCase(name);

  if (StrEnds(ln, "id")) {
    return "integer";
  }

  return "string";
}

function convertToOpenAPIType(type: string) {
  if (type == "number") {
    return "integer";
  }

  if (type == "date") {
    return "string"
  }

  return type;
}

function convertRequestBodyToProperties(parameters: IBodyParameter[]) {
  const properties = {};
  let property;

  for (let i = 0; i < parameters.length; i++) {
    property = {
      type: parameters[i].type
    };

    if (parameters[i].type == "array") {
      property.SetProperty("items", {
        type: parameters[i].items
      });
    }

    properties.SetProperty(parameters[i].name, property);
  }

  return properties;
}

function getRequestBodyParameters(route: Route) {
  const parameters: IBodyParameter[] = [];

  if (!route.config.HasProperty("params")) {
    return parameters;
  }

  let key;
  let routeParameter: RouteParameter;
  let store;

  for (key in route.config.params) {
    routeParameter = route.config.params[key];
    store = routeParameter.GetOptProperty("store", "query");

    if (store != "body") {
      continue;
    }

    parameters.push({
      name: key,
      type: convertToOpenAPIType(routeParameter.type),
      required: !tools_web.is_true(routeParameter.GetOptProperty("optional")),
      items: routeParameter.GetOptProperty("items")
    });
  }

  return parameters;
}

function getPathParameters(pattern: string) {
  const params: IParameter[] = [];
  const splitted = pattern.split("/");
  let name;

  for (let i = 0; i < splitted.length; i++) {
    if (StrBegins(splitted[i], ":")) {
      name = splitted[i].slice(1);

      params.push({
        "in": "path",
        name,
        required: true,
        schema: {
          type: convertPathParameterType(name)
        }
      });
    }
  }

  return params;
}

function getQueryParameters(route: Route) {
  const parameters: IParameter[] = [];

  if (!route.config.HasProperty("params")) {
    return parameters;
  }

  let key;
  let routeParameter: RouteParameter;
  let store;
  let openapiParameter: IParameter;
  let schema: IParameterSchema

  for (key in route.config.params) {
    routeParameter = route.config.params[key];
    store = routeParameter.GetOptProperty("store", "query");

    if (store != "query") {
      continue;
    }

    schema = {
      type: convertToOpenAPIType(routeParameter.type),
    };

    if (routeParameter.type == "number") {
      if (routeParameter.HasProperty("min")) {
        schema.minimum = routeParameter.min;
      }

      if (routeParameter.HasProperty("max")) {
        schema.maximum = routeParameter.max;
      }
    }

    if (!IsEmptyValue(routeParameter.GetOptProperty("val"))) {
      schema["default"] = routeParameter.val;
    }

    openapiParameter = {
      "in": store,
      name: key,
      schema,
      required: !tools_web.is_true(routeParameter.GetOptProperty("optional")),
    };

    if (!IsEmptyValue(routeParameter.GetOptProperty("description"))) {
      openapiParameter.description = routeParameter.description;
    }

    if (!IsEmptyValue(routeParameter.GetOptProperty("example"))) {
      openapiParameter.example = routeParameter.example;
    }

    parameters.push(openapiParameter);
  }

  return parameters;
}

function getRouteSecurity(route: Route) {
  if (tools_web.is_true(route.config.GetOptProperty("anonymous"))) {
    return [];
  }

  if (!route.config.HasProperty("mode")) {
    return [{
      "DefaultCookieAuth": []
    }];
  }

  const securities: ISecurity[] = [];

  if (route.config.mode.indexOf("app") !== -1) {
    securities.push({
      "BasicAppAuth": []
    });
  }

  if (route.config.mode.indexOf("user") !== -1) {
    securities.push({
      "DefaultCookieAuth": []
    })
  }

  return securities;
}

function normalizePattern(pattern: string) {
  const splitted = pattern.split("/");
  const result = [];

  for (let i = 0; i < splitted.length; i++) {
    if (StrBegins(splitted[i], ":")) {
      result.push(`{${splitted[i].slice(1)}}`);
    } else {
      result.push(splitted[i]);
    }
  }

  const joined = result.join("/");

  if (!StrBegins(joined, "/")) {
    return `/${joined}`
  }

  return joined;
}
