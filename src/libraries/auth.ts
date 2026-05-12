import { smartHR } from "@typings/smartHR";

export function getAuthData(Request: Request) {
  try {
    if (smartHR.lib.type.isNull(Request)) {
      smartHR.lib.log.write("Не передан объект запроса");
      return false;
    }

    const appId = (!smartHR.lib.type.isNull(smartHR.lib.request.getHeader(Request, "x-app-id"))
      ? Trim(smartHR.lib.request.getHeader(Request, "x-app-id"))
      : Trim(Request.QueryString.GetOptProperty("app-id", "") as string)
    );

    if (!smartHR.lib.type.isNull(appId)) {
      const appLogin = Request.AuthLogin;
      const appPassword = Request.AuthPassword;

      if (smartHR.lib.type.isNull(appLogin) || smartHR.lib.type.isNull(appPassword)) {
        smartHR.lib.log.write(`Приложению [${appId}] отказано в доступе [empty credentials]`);
        return false;
      }

      const appDoc = getApplicationDocument(appId);
      if (smartHR.lib.type.isNull(appDoc)) {
        smartHR.lib.log.write(`Приложению [${appId}] отказано в доступе [app doc not found]`);
        return false;
      }

      let hasAccess = false;
      const credentials = appDoc.TopElem.credentials;
      let _credential;
      let _credentialDoc;

      for (let i = 0; i < ArrayCount(credentials); i++) {
        _credential = credentials[i];
        _credentialDoc = tools.open_doc<CredentialDocument>(_credential.id);

        if (_credentialDoc == undefined) {
          smartHR.lib.log.write(`Карточка удостоверения [${_credential.id}] повреждена`);
          continue;
        }

        if (
          _credentialDoc.TopElem.login.Value == appLogin
          && tools.make_password(_credentialDoc.TopElem.password.Value, true)
          == tools.make_password(appPassword, false)
        ) {
          hasAccess = true;
          break;
        }
      }

      if (!hasAccess) {
        smartHR.lib.log.write(`Приложению [${appId}] отказано в доступе [has not access]`);
        return false;
      }

      return { type: "app", id: RValue(appDoc.DocID), doc: appDoc };
    }

    const userInit = tools_web.user_init(Request, Request.Query);

    if (!userInit.access) {
      smartHR.lib.log.write("Клиент не авторизован");
    }

    const curUserID = Request.Session.Env.curUserID;
    const curUser = Request.Session.Env.curUserl

    if (smartHR.config.log.auth) {
      smartHR.lib.log.write(`Пользователь [${curUserID}] успешно авторизован`);
    }

    return { type: "user", id: RValue(curUserID), doc: curUser };
  } catch (err) {
    smartHR.lib.log.write(`В процессе проверки авторизации произошла ошибка: ${err}`);
    return false;
  }
}

function authenticateUser(req: Request) {
  const userInit = tools_web.user_init(req, req.Query);

  if (!userInit.access) {
    smartHR.lib.log.write("Клиент не авторизован");
    return null;
  }

  const id = req.Session.Env.curUserID;

  return {
    id,
    type: "user"
  };
}

function authenticateApplication(req:Request, xAppId: string) {
  const login = req.AuthLogin;
  const password = req.AuthPassword;

  if (smartHR.lib.type.isUndef(login) || smartHR.lib.type.isUndef(password)) {
    return null;
  }

  const applicationDocument = tools.get_doc_by_key<RemoteApplicationDocument>("remote_application", "app_id", xAppId);

  if (applicationDocument === null) {
    return null;
  }

  const passwordHash = tools.make_password(password, false);
  const credentials = applicationDocument.TopElem.credentials;
  let credentialDocument;

  for (let i = 0; i < credentials.ChildNum; i++) {
    credentialDocument = tools.open_doc<CredentialDocument>(credentials[i].id.Value);

    if (credentialDocument === undefined) {
      continue;
    }

    if (
      credentialDocument.TopElem.login.Value == login
      && tools.make_password(credentialDocument.TopElem.password.Value, true) == passwordHash
    ) {
      return {
        type: "app",
        id: RValue(applicationDocument.DocID)
      };
    }
  }

  return null;
}

export function authenticate(req: Request) {
  const xAppId = smartHR.lib.request.getHeader(req, "x-app-id");

  if (smartHR.lib.type.isNull(xAppId)) {
    return authenticateUser(req);
  } else {
    return authenticateApplication(req, xAppId);
  }
}

export function getApplicationDocument(appId: string) {
  const remoteApplicationCat = ArrayOptFirstElem(tools.xquery<{ PrimaryKey: number }>(`for $elem in remote_applications where $elem/app_id = ${XQueryLiteral(UrlDecode(appId))} return $elem/id,$elem/__data`));

  if (smartHR.lib.type.isNull(remoteApplicationCat)) {
    smartHR.lib.log.write(`Приложение с кодом [${appId}] не найдено`);
    return null;
  }

  const remoteApplicationDoc: RemoteApplicationDocument = tools.open_doc(remoteApplicationCat.PrimaryKey);

  if (remoteApplicationDoc === undefined) {
    smartHR.lib.log.write(`Документ приложения [${remoteApplicationCat.PrimaryKey}] поврежден`);
    return null;
  }

  return remoteApplicationDoc;
}
