import process from "node:process";
import {
  createHash,
  timingSafeEqual
} from "node:crypto";

export type CheckoutMode =
  | "disabled"
  | "private"
  | "public";

export function getCheckoutMode(): CheckoutMode {
  if (
    process.env.ESIM_CHECKOUT_ENABLED !== "true"
  ) {
    return "disabled";
  }

  const mode = process.env.ESIM_CHECKOUT_MODE;

  if (mode === "public") {
    return "public";
  }

  if (mode === "private") {
    return "private";
  }

  return "disabled";
}

export function hasCheckoutAccess(
  accessKey: unknown
): boolean {
  const mode = getCheckoutMode();

  if (mode === "disabled") {
    return false;
  }

  if (mode === "public") {
    return true;
  }

  const secret = process.env.ESIM_TEST_ACCESS_KEY;

  if (
    !secret ||
    secret.length < 32 ||
    typeof accessKey !== "string" ||
    accessKey.length > 512
  ) {
    return false;
  }

  const expected = createHash("sha256")
    .update(secret, "utf8")
    .digest();

  const received = createHash("sha256")
    .update(accessKey, "utf8")
    .digest();

  return timingSafeEqual(expected, received);
}
