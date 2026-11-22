export const DEMO_OTP_CODE = "1234";

export function isRoomPinValid(passwordProtected: boolean, pin: string): boolean {
  return !passwordProtected || /^\d{4}$/.test(pin);
}

export function isDemoOtpValid(code: string): boolean {
  return code === DEMO_OTP_CODE;
}