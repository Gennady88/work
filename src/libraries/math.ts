/* eslint-disable @typescript-eslint/no-explicit-any */

export function ceil(realNumber: number) {
  return Math.ceil(realNumber);
}

export function floor(realNumber: number) {
  return OptInt(realNumber, realNumber);
}
