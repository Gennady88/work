import { smartHR } from "@typings/smartHR";
import { EndpointConfig } from "@typings/smartHR";

export function config(): EndpointConfig {
    return {
        "/swagger": {
            put: {
                handler: "updateSwagger",
                mode: ["app"],
                desc: "Обновлени swagger документации"
            }
        },
    };
}

export function updateSwagger() {
    return smartHR.lib.response.ok(smartHR.lib.swagger.init());
}
