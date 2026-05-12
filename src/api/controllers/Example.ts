import { smartHR } from "@typings/smartHR";
import { EndpointConfig } from "@typings/smartHR";

export function config(): EndpointConfig {
  return {
    "/example": {
      get: {
        handler: "getSomes",
        anonymous: true,
        desc: "Пример эндпоинта"
      }
    },
  };
}

export function getSomes() {
  return smartHR.lib.response.ok(smartHR.lib.sql.execProcedure("prc_example", null));
}
