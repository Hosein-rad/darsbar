import type { Role } from "../../db/schema/auth";

const hour = 3600000,
  day = 24 * hour;
export function policy(roles: Role[]) {
  if (roles.includes("admin"))
    return { staff: true, idle: 12 * hour, absolute: 7 * day };
  if (roles.includes("teacher"))
    return { staff: true, idle: 7 * day, absolute: 30 * day };
  if (roles.length === 1 && roles[0] === "student")
    return { staff: false, idle: 30 * day, absolute: 90 * day };
  throw new Error("No supported role");
}
export function normalizePin(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15));
}
export function validCredential(value: string, staff: boolean) {
  return staff
    ? value.length >= 15 &&
        value.length <= 128 &&
        /[a-zA-Z]/.test(value) &&
        /\d/.test(value)
    : /^[0-9]{6}$/.test(value);
}
export const usernamePattern = /^[a-z][a-z0-9._]{2,29}$/;
export const studentPattern = /^[a-z]\.[a-z]+(?:[2-9]|[1-9][0-9]+)?$/;
