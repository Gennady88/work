import { smartHR } from "@typings/smartHR";

export function getServerType() {
  if (smartHR.env.IS_WORKER) {
    return "worker";
  }

  if (smartHR.env.IS_WEB) {
    return "web";
  }

  return null;
}
