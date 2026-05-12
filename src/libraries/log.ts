import { smartHR } from "@typings/smartHR";
import { ActiveThread } from "@typings/smartHR/index.d";

export function write<T>(
  message: T,
  type: keyof typeof smartHR.LOG_LEVELS = "INFO",
  logCode = "main_log",
  activityId?: number
) {
  if (smartHR.lib.type.isUndef(message)) {
    write("Не передан текст для записи в журнал", "WARNING");
  }

  if (activityId === undefined) {
    try {
      activityId = ActiveThread.UniqueThreadId;
    } catch (_error) {
      activityId = UniqueID();
    }
  }

  logCode = StrLowerCase(`smartHR_${logCode}`);

  EnableLog(logCode);
  LogEvent(
    logCode,
    `[${StrUpperCase(type)}] ${smartHR.lib.type.isObject(message) ? tools.object_to_text({ activityId, message}, "json") : message}`
  );
}

export function info<T>(message: T, logCode?: string, activityId?: number) {
  return write<T>(message, "INFO", logCode, activityId);
}

export function error<T>(message: T, logCode?: string, activityId?: number) {
  return write<T>(message, "ERROR", logCode, activityId);
}

export function warning<T>(message: T, logCode?: string, activityId?: number) {
  return write<T>(message, "WARNING", logCode, activityId);
}

export function getLogPath(name = "xhttp", date = CurDate, baseUrl = "x-local://Logs/"): string {
  const dayPart = (Day(date) < 10 ? "0" + Day(date) : Day(date));
  const monthPart = (Month(date) < 10 ? "0" + Month(date) : Month(date));

  if (name === "spxml_unibridge") {
    return baseUrl + name + "_" + dayPart + monthPart + Year(date) + ".log"
  } else {
    return baseUrl + name + "-" + Year(date) + "-" + monthPart + "-" + dayPart + ".log"
  }
}
