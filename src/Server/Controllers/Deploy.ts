import { smartHR } from "@typings/smartHR";
import { EndpointConfig } from "@typings/smartHR";

export function config(): EndpointConfig {
    return {
        "deploy/version": {
            get: {
                handler: "getAPIVersion",
                anonymous: true,
                desc: "Версия API"
            }
        },
        "deploy/version/deployer": {
            get: {
                handler: "getDeployerVersion",
                anonymous: true
            }
        }
    };
}

/**
 * Возвращает версию API из конфига
 */
export function getAPIVersion() {
    return smartHR.lib.response.ok(smartHR.config.GetOptProperty("version", "no-version"));
}

export function getDeployerVersion() {
    return GetFileModDate(this.Form.Url);
}
