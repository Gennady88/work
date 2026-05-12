/// @html

import { smartHR, Controller, RouteObject } from "@typings/smartHR";

function handle(req: Request, res: Response): void {
  req.AddRespHeader("X-API-VERSION-DATE", smartHR.config.GetOptProperty("version", "no-version"));

  if (req.Method == "OPTIONS") {
    req.AddRespHeader("Access-Control-Allow-Credentials", "true");
    req.AddRespHeader("Access-Control-Allow-Headers", smartHR.config.network.headers.join(", "));
    req.AddRespHeader("Access-Control-Allow-Methods", smartHR.config.network.methods.join(", "));
    smartHR.lib.request.cors(req);
    req.SetRespStatus(200, "");
    req.AddRespHeader("Content-Length", "0");
    return res.Write("");
  }

  const staticFilePath = UrlToFilePath(UrlAppendPath("x-local://wt/web/", req.UrlPath));

  if (
    req.Method == "GET"
    && (
      StrContains(staticFilePath, "swagger")
      || StrContains(staticFilePath, ".yaml")
      || StrContains(staticFilePath, "/smartHR/server/static")
    )
    && FilePathExists(staticFilePath)
    && !IsDirectory(staticFilePath)
  ) {
    return res.HandleStaticFile(staticFilePath);
  }

  const routeObject = smartHR.lib.url.getRouteObject(smartHR.api.routes, req.UrlPath, req.Method) as RouteObject;

  if (smartHR.lib.type.isNull(routeObject)) {
    smartHR.lib.response.notFound(res, `В библиотеке отсутствует обработчик по url ${req.UrlPath} для метода ${req.Method}`);
    return;
  }

  const controllerConfig = routeObject.route.config;
  const funcName = controllerConfig.handler;
  const callParams = routeObject.params;
  const controller = OpenCodeLib<Controller>(routeObject.route.controller_path);

  const requestContentType = req.Header.GetOptProperty(
    "Content-Type",
    "application/json; charset=utf-8"
  );

  const handlerContentType = controllerConfig.GetOptProperty("contentType", requestContentType);

  if (requestContentType != handlerContentType) {
    smartHR.lib.response.unsupportedMediaType(res, `Content-Type ${requestContentType} не поддерживается функцией ${funcName}. Поддерживаемый ContentType - ${routeObject.route.config.contentType}`);
    return;
  }

  req.RespContentType = handlerContentType;

  let params;

  try {
    if (!smartHR.lib.type.isUndef(routeObject.requestParams)) {
      params = smartHR.lib.validator.parse(req, routeObject.requestParams);
    }
  } catch (error) {
    smartHR.lib.response.unprocessableContent(res, error.message);
    return;
  }

  const isMethodAnonymous = tools_web.is_true(controllerConfig.GetOptProperty("anonymous"));

  if (!isMethodAnonymous) {
    const auth = smartHR.lib.auth.authenticate(req);

    if (auth === null) {
      req.Session.SetProperty("url_prev_auth", smartHR.lib.request.getHeader(req, "referer"));
      smartHR.lib.response.unauthorized(res);
      return;
    }

    const permissions = controllerConfig.GetOptProperty("mode", ["user"]);

    if (permissions.indexOf(auth.type) === -1) {
      smartHR.lib.response.forbidden(res, `Функция [${funcName}] недоступна для вызова от имени ${(auth.type == "user" ? "пользователя" : "приложения")}`);
      return;
    }

    const handlerAccessFunction = controllerConfig.GetOptProperty("access");

    if (!smartHR.lib.type.isNull(handlerAccessFunction)) {
      try {
        const isAllow = CallObjectMethod(
          controller,
          handlerAccessFunction,
          [
            req,
            res,
            smartHR.lib.object.extend<Object, Object>(callParams, [params])
          ]
        );

        if (!isAllow) {
          smartHR.lib.response.forbidden(res, "Недостаточно прав доступа для вызова функции [access]")
          return;
        }
      } catch (error) {
        smartHR.lib.response.abort(res, `Произошла неизвестная ошибка: ${error}`);
        return;
      }
    }
  }

  try {
    const executionResult = (CallObjectMethod(controller, controllerConfig.handler, [
      req,
      res,
      smartHR.lib.object.extend<Object, Object>(callParams, [params])
    ]));

    if (!smartHR.lib.type.isNull(executionResult)) {
      return Response.Write(smartHR.lib.response.prepare(req, res, executionResult));
    }
  } catch (error) {
    smartHR.lib.response.abort(res, `Произошла неизвестная ошибка: ${error}`);
  }
}

handle(Request, Response);
