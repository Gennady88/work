import { smartHR } from "@typings/smartHR";

export function obtain<T = Object>(cacheCode: string, ttl = 600) {
  if (smartHR.lib.type.isNull(cacheCode)) {
    throw new Error("Не указан код кэша");
  }

  const cache = tools_web.get_user_data(cacheCode);

  if (cache === null) {
    tools_web.set_user_data(cacheCode, {}, ttl);
  }

  return tools_web.get_user_data<T>(cacheCode);
}

export function getProperty(cacheCode: string, propertyName: string | number) {
  return obtain(cacheCode).GetOptProperty(propertyName as string);
}

export function setProperty<T>(cacheCode: string, propertyName: string | number, propertyValue: T, ttl = 600) {
  const cache = obtain(cacheCode);
  cache.SetProperty(propertyName, propertyValue);
  tools_web.set_user_data(cacheCode, cache, ttl);

  return true;
}

export function removeProperty(cacheCode: string, propertyName: string | number) {
  const cache = obtain(cacheCode);

  if (cache.HasProperty(propertyName)) {
    cache[propertyName] = undefined;
  }

  return true;
}

export function remove(cacheCode: string) {
  return obtain(cacheCode, 0);
}

export function get(cacheCode: string) {
  return obtain(cacheCode);
}
