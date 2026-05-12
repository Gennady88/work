import { Config, Controller, IAPI, RouteConfig } from "@typings/smartHR";
import { lib as TLibraries } from "@libraries/index";
import { md as TModules } from "@modules/index";

// eslint-disable-next-line @typescript-eslint/no-unused-expressions
"META:NAMESPACE:smartHR";

export const LOG_LEVELS = {
  CRITICAL: 0,
  ERROR: 1,
  WARNING: 2,
  INFO: 3,
  VERBOSE: 4
};

export const env = {
  IS_WEB: false,
  IS_WORKER: false,
  IS_DOCKER: false,
  CONNECTION_STRING: "",
  TRUST_SQL_SERVER_CERTIFICATE: false,
  DB_TYPE: "",
};

export const api: IAPI = {
  config: null,
  routes: []
};

export const lib: TLibraries = {
  access: undefined,
  agent: undefined,
  array: undefined,
  auth: undefined,
  cache: undefined,
  code: undefined,
  config: undefined,
  date: undefined,
  db: undefined,
  excel: undefined,
  file: undefined,
  format: undefined,
  log: undefined,
  math: undefined,
  migrator: undefined,
  object: undefined,
  query: undefined,
  request: undefined,
  response: undefined,
  sql: undefined,
  swagger: undefined,
  type: undefined,
  url: undefined,
  validator: undefined,
  xml: undefined
};

export const md: TModules = {
  resource: undefined
};

export const config: Config = {
  baseUrl: undefined,
  env: undefined,
  urls: undefined,
  logs_types: undefined,
  log: undefined,
  directories: undefined,
  exts: undefined,
  network: undefined,
  version: undefined,
};

/**
 * Регистрация библиотек
 */
function loadLibraries(root: Object, dependencies: string, dependencyType: string) {
  const fileList = ReadDirectory(dependencies);
  let fileUrl;
  let dependencyName = "";

  for (fileUrl in fileList) {
    if (IsDirectory(fileUrl)) {
      loadLibraries(root, fileUrl, dependencyType);
      continue;
    }

    try {
      dependencyName = FileName(UrlToFilePath(fileUrl)).split(".")[0];

      if (dependencyType === "Library") {
        root.SetProperty(dependencyName, OpenCodeLib(fileUrl));
      }

      if (dependencyType === "Namespace") {
        root.SetProperty(dependencyName, OpenCodeLib(fileUrl));
      }
    } catch (error) {
      alert(`${" 💩 "} Зависимость "${dependencyName}" типа "${dependencyType}" не зарегистрирована.\nОшибка: ${error.message}`);
    }
  }
}

/**
 * Создаем дерево маршрутов
 */
function collectRoutes(root: typeof api, path: string): void | null {
  if (!IsDirectory(path)) {
    throw new Error(`${"💩"} Ошибка сборки адресов обработчиков. Необходимо указать валидный путь в качестве аргумента вместо  ${path}`);
  }

  const oAssembly = tools.dotnet_host.Object.GetAssembly("WebSoft.RegExp.dll");
  const regexp = oAssembly.CreateClassObject<Websoft.RegExp.RegExp>("Websoft.RegExp.RegExp");
  regexp.Global = true;
  regexp.IgnoreCase = true;
  regexp.Pattern = "([a-zA-Z_]*).(ts|js)$";

  const subDirectories = ReadDirectory(path);
  let url;
  let fileExt = "";
  let libController = null;
  let controllerConfig = null;
  let pattern;
  let method;

  for (url in subDirectories) {
    if (IsDirectory(url)) {
      collectRoutes(root, url);
      continue;
    }

    fileExt = StrLowerCase(UrlPathSuffix(url));

    if (config.exts.handlers.indexOf(fileExt) === -1) {
      alert(`Некорректное расширение обработчика ${fileExt}`);
      continue;
    }

    DropFormsCache(url);

    try {
      libController = OpenCodeLib<Controller>(url);
      controllerConfig = CallObjectMethod(libController, "config", []);
    } catch (error) {
      alert(`${"💩"} ошибка при инциализации обработчика ${url} - ${error}`);
      continue;
    }

    for (pattern in controllerConfig) {
      for (method in (controllerConfig.GetProperty(pattern) as Object)) {
        if (config.network.methods.indexOf(StrUpperCase(method)) === -1) {
          alert(`${"💩"} Некорректный HTTP метод "${method}" в обработчике ${url}`);
          continue;
        }

        root.routes.push({
          config: controllerConfig.GetProperty(pattern).GetProperty(method) as RouteConfig,
          pattern: pattern,
          method: StrUpperCase(method),
          regexp_object: lib.url.patternToRegExpObject(pattern, config.baseUrl),
          controller_path: url
        });
      }
    }
  }
}

/**
 * Инициализация конфига
 */
function initConfiguration() {
  try {
    tools.extend_object(config, ParseJson(LoadUrlText("./config.json", {
      DetectContentCharset: true
    })));
    alert("✅ Конфиг успешно инициализирован");
  } catch (error) {
    throw new Error(`${"💩"} Конфиг не может быть инициализированю\nОшибка ${error}`);
  }
}

function initAPI(apiItem: typeof api) {
  apiItem.routes = [];
  collectRoutes(apiItem, "x-local://wt/web/smartHR/server/api/controllers");
  collectRoutes(apiItem, "x-local://wt/web/smartHR/server/Server/Controllers");
}

/**
 * Инициализация библиотек
 */
export function initLibraries() {
  loadLibraries(lib, config.directories.libraries, "Library");
  loadLibraries(md, config.directories.modules, "Library");
}

function initEnvironment() {
  env.IS_DOCKER = tools_web.is_true(AppConfig.GetOptProperty("IS_DOCKER"));
  env.IS_WEB = (tools.sys_db_capability & tools.UNI_CAP_WEB_ROLE) !== 0;
  env.IS_WORKER = (tools.sys_db_capability & tools.UNI_CAP_WORKER_ROLE) !== 0;
  env.TRUST_SQL_SERVER_CERTIFICATE = tools_web.is_true(AppConfig.GetOptProperty("TRUST_SQL_SERVER_CERTIFICATE"));

  env.CONNECTION_STRING = tools.spxml_unibridge.Object.provider.GetProviderConfigValue("NoMarsConnectionString");
  env.CONNECTION_STRING = StrReplace(env.CONNECTION_STRING, "Trusted_Connection=true", "Trusted_Connection=Yes");

  if (env.TRUST_SQL_SERVER_CERTIFICATE) {
    env.CONNECTION_STRING += ";TrustServerCertificate=True";
  }

  env.DB_TYPE = StrLowerCase(tools.spxml_unibridge.Object.provider.GetProviderConfigValue("DBType"));
}

/**
 * Инициализация всех зависимостей
 */
export function init() {
  DropFormsCache("x-local://wt/web/smartHR/server/*");

  initEnvironment();
  initConfiguration();

  if (config == null) {
    return;
  }

  alert(`${"🛠️"} Текущая версия: ${config.GetOptProperty("version", "no-version")}`);

  try {
    cleanTempDirectory();
  } catch (error) {
    alert(`${"💩"} Произошла ошибка при очистке временной директории: ${error}`);
  }

  try {
    clearUploadFiles();
  } catch (error) {
    LogEvent("smartHR_lib_initialization_clean_cache_directory", "Произошла ошибка при удалении папки upload_files");
    LogEvent("smartHR_lib_initialization_clean_cache_directory", error);
  }

  initLibraries();
  initAPI(api);
  alert(`Зависимости инициализированны на сервере: ${lib.config.getServerType() ?? "unknown"}`);

  if (env.IS_WORKER) {
    lib.migrator.init();
  }

  initObjects();
}

/**
 * Удаление файлов во временной директории WebSoft HCM
 */
export function cleanTempDirectory() {
  EnableLog("smartHR_lib_initialization_clean_temp_directory", true);

  const tempDirPath = ObtainTempDirectoryPath();
  const parentTempDirPath = ParentDirectory(tempDirPath);
  DeleteDirectory(tempDirPath);

  LogEvent("smartHR_lib_initialization_clean_temp_directory", `Запуск удаления временных файлов из директории "${parentTempDirPath}"`);

  const tempElements = ReadDirectoryByPath(parentTempDirPath);
  LogEvent("smartHR_lib_initialization_clean_temp_directory", `Найдено временных файлов/директорий ${tempElements.length}`);

  let elementModificationDate;
  let i = 0;

  for (i = 0; i < tempElements.length; i++) {
    elementModificationDate = GetFileModDate(tempElements[i]);

    if (DateDiff(CurDate, elementModificationDate) >= 7 * 86400) {
      if (IsDirectory(tempElements[i])) {
        try {
          DeleteDirectory(tempElements[i]);
          LogEvent("smartHR_lib_initialization_clean_temp_directory", `Удалена директория ${tempElements[i]} с датой редактирования ${elementModificationDate}`);
        } catch (error) {
          LogEvent("smartHR_lib_initialization_clean_temp_directory", `Невозможно удалить директорию ${tempElements[i]} по причине "${error}"`);
        }
      } else {
        try {
          DeleteFile(tempElements[i]);
          LogEvent("smartHR_lib_initialization_clean_temp_directory", `Удален файл ${tempElements[i]} с датой редактирования ${elementModificationDate}`);
        } catch (error) {
          LogEvent("smartHR_lib_initialization_clean_temp_directory", `Невозможно удалить файл ${tempElements[i]} по причине "${error}"`);
        }
      }
    }
  }

  LogEvent("smartHR_lib_initialization_clean_temp_directory", `Завершение удаления временных файлов из директории "${parentTempDirPath}"`);
}

/**
 * Удаление папки /share/uploaded_files из директории WebSoft HCM
 */
export function clearUploadFiles() {
  EnableLog("smartHR_lib_initialization_clean_cache_directory", true);
  LogEvent("smartHR_lib_initialization_clean_cache_directory", "Начало удаления папки uploaded_files");
  const urlPath: string = "x-local://share/uploaded_files";

  try {
    DeleteDirectory(urlPath);
    LogEvent("smartHR_lib_initialization_clean_cache_directory", "Папка upload_files удалена");
  } catch (_error) {
    LogEvent("smartHR_lib_initialization_clean_cache_directory", "Папка upload_files не найдена");
  }

  LogEvent("smartHR_lib_initialization_clean_cache_directory", "Завершено удаление папки upload_files");
}

function initObjects() {
  let webRuleDocument = tools.get_doc_by_key<WebRuleDocument>("web_rule", "code", "smartHR_api");

  if (webRuleDocument === null) {
    webRuleDocument = tools.new_doc_by_name<WebRuleDocument>("web_rule");
    webRuleDocument.BindToDb();

    webRuleDocument.TopElem.code.Value = "smartHR_api";
    webRuleDocument.TopElem.name.Value = "REST API";
    webRuleDocument.TopElem.url.Value = "/api/*";
    webRuleDocument.TopElem.is_enabled.Value = true;
    webRuleDocument.TopElem.redirect_url.Value = "/smartHR/server/api/api.html";

    webRuleDocument.Save();
  }

  let swaggerWebRuleDocument = tools.get_doc_by_key<WebRuleDocument>("web_rule", "code", "smartHR_swagger");

  if (swaggerWebRuleDocument === null) {
    swaggerWebRuleDocument = tools.new_doc_by_name<WebRuleDocument>("web_rule");
    swaggerWebRuleDocument.BindToDb();

    swaggerWebRuleDocument.TopElem.code.Value = "smartHR_swagger";
    swaggerWebRuleDocument.TopElem.name.Value = "Swagger API";
    swaggerWebRuleDocument.TopElem.url.Value = "/swagger*";
    swaggerWebRuleDocument.TopElem.is_enabled.Value = true;
    swaggerWebRuleDocument.TopElem.redirect_url.Value = "/smartHR/server/static/swagger/index.html";

    swaggerWebRuleDocument.Save();
  }
}
