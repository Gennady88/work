import { smartHR } from "@typings/smartHR";

/**
 * Сдвигает дату на указанное количество дней
 * @param date Дата
 * @param value Количество дней для сдвига (Может быть и отрицательное)
 * @returns Новая дата
 */
export function dayOffset(date: Date, value: number): Date {
  date = OptDate(date);
  value = OptInt(value);

  if (
    smartHR.lib.type.isNull(date)
    || smartHR.lib.type.isNull(value)
  ) {
    return null;
  }

  return DateOffset(date, value * 86400);
}

/**
 * Возвращает разницу дат в днях
 * @param startDate дата начала
 * @param endDate Дата завершения
 * @returns
 */
export function daysDiff(startDate: Date, endDate: Date): number {
  return DateDiff(startDate, endDate) / 86400;
}

/**
 * Возвращает строку с периодом дат в читаемом виде
 * Если день один и тот же: 1 января с 10:00 по 12:10.
 * Если дни разные, но месяц один и тот же: 1 - 4 января.
 * Если дни разные и разные месяцы: 1 января - 4 февраля.
 * @param start_date Дата начала
 * @param finish_date Дата завершения
 * @returns
 */
export function readableFormat(start_date: Date, finish_date: Date): string {
  const monthArray = [
    "января",
    "февраля",
    "марта",
    "апреля",
    "мая",
    "июня",
    "июля",
    "августа",
    "сентября",
    "октября",
    "ноября",
    "декабря"];

  const sameDay = StrDate(start_date, false) == StrDate(finish_date, false);
  const startDay = Day(start_date);
  const startMonth = monthArray[Month(start_date) - 1];

  if (sameDay) {
    const startHour = StrInt(Hour(start_date), 2);
    const startMinute = StrInt(Minute(start_date), 2);
    const finishHour = StrInt(Hour(finish_date), 2);
    const finishMinute = StrInt(Minute(finish_date), 2);

    return `${startDay} ${startMonth} с ${startHour}:${startMinute} по ${finishHour}:${finishMinute};`
  }

  const sameMonth = Month(start_date) == Month(finish_date);
  const finishDay = Day(finish_date);
  const finishMonth = monthArray[Month(finish_date) - 1];

  return `${startDay}${sameMonth ? null : ` ${startMonth}`} - ${finishDay} ${sameMonth ? startMonth : finishMonth}`;
}

export function getTimeZoneOffset(timeZone: string): number {
  const direction = (StrBegins(timeZone, "+") ? (-1) : 1);
  const offset: number = OptInt(StrReplace(timeZone, ":", ""));

  return direction * (offset / 100) * 3600 + (offset % 100) * 60;
}

export function getTimeZone(date: Date): string {
  const dateString = String(StrMimeDate(date));

  return `${dateString.slice(dateString.length - 5, dateString.length - 2)}:${dateString.slice(dateString.length - 2, dateString.length)}`;
}

export function dateUTC(date: Date): Date {
  return DateOffset(date, getTimeZoneOffset(getTimeZone(date)));
}

export function changeTimeZone(date: Date, timeZone: string): Date {
  return DateOffset(dateUTC(date), getTimeZoneOffset(timeZone) * (-1));
}

/**
 * Проверяет является ли дата субблотой или воскресеньем
 * @param date Дата
 * @returns
 */
export function isWeekend(date: Date): boolean {
  const weekDay = WeekDay(date);

  return weekDay == 6 || weekDay == 0;
}
