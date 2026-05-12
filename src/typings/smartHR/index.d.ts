import config from "@config";
import api_config from "@config";

export interface Config extends Object {
    baseUrl: string,
    env: "prod" | "dev";
    // ссылки на порталы
    urls: typeof config.urls;
    // типы логов
    logs_types: typeof config.logs_types;
    // глобальный лог
    log: typeof config.log;
    // список основных директорий
    directories: typeof config.directories;
    exts: typeof config.exts;
    network: typeof api_config.network;
    version: string;
}

/**
 * API
 */
export declare interface IAPI {
    /** Конфигурация апи */
    config: {
        network: {
            hosts: {},
            origins: typeof api_config.network.origins;
            methods: string[];
            content_types: string[];
            headers: string[];
        },
        exts: {
            handlers: string[];
        },
        baseUrl: string
    };
    /** Список роутов для обработчика */
    routes: Route[];
}
/**
 * Параметры запроса обработчика
 */

export type IHandlerCallerParams<T = unknown> = Object & {
    caller: {
        type: string;
        id: number;
        doc: CollaboratorDocumentTopElem | RemoteApplicationDocument;
    }
} & {
    [K in keyof T]: T[K];
};

export type EndpointConfig = {
    [key: string]: {
        get?: RouteConfig;
        post?: RouteConfig;
        put?: RouteConfig;
        "delete"?: RouteConfig;
        patch?: RouteConfig;
    }
};

export type RouteConfig = {
    handler: string;
    mode?: string[];
    desc?: string;
    access?: string;
    anonymous?: boolean;
    accept?: string[];
    contentType?: string;
    params?: RouteParameters;
};

type PatternObjectKey = {
    name: string;
    modifier: string;
};

export type PatternObject = {
    regexp: string;
    keys: PatternObjectKey[];
};

export type Route = {
    config: RouteConfig;
    pattern: string;
    method: string;
    regexp_object: PatternObject;
    controller_path: string;
};

type RouteParams = unknown & Object;

export type Controller = {
    config: () => EndpointConfig;
} & {
    [key: string]: (request?: Request, response?: Response, parameters?: Object) => string;
};

export type RouteObject = {
    route: Route;
    params: RouteParams;
    requestParams: RouteParameters;
};

export type RouteParameter = Object & {
    type: "boolean" | "number" | "string" | "date" | "array" | "object";
    format?: "real" | "date";
    val?: string | number | boolean | null | Date | Object;
    optional?: boolean;
    nullable?: boolean;
    min?: number;
    max?: number;
    example?: string | number | string[] | number[];
    items?: string;
    store?: "query" | "body";
    description?: string;
};

export type RouteParameters = {
    [key: string]: RouteParameter;
};

interface RequestType {
    items: XmlMultiElem<{
        fields: XmlMultiElem<unknown>;
    }>
}

interface CustomTemplates {
    request_type: RequestType
}

export const custom_templates: CustomTemplates;

export const ActiveThread: {
    UniqueThreadId: number;
};

export * as smartHR from "@SHRF";

type KeyValuePair = {
    Key: string;
    Value: string;
};

export namespace wshmcxNet {
    export class Sql {
      Init(connectionString: string): void;
      ExecuteProcedure(
            procedureName: string,
            serializedParameters: string
        ): KeyValuePair[][];
      ExecutePaginationProcedure(
            procedureName: string,
            page: number,
            sizr: number, serializedParameters: string
        ): [number, KeyValuePair[][]];
      ExecuteNonQuery(commandText: string): void;
    }
}
