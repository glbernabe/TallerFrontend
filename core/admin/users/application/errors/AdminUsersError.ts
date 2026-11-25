export type AdminUsersErrorCode =
  | "INVALID_USER_ID"
  | "USERNAME_REQUIRED"
  | "USERNAME_LENGTH"
  | "EMAIL_REQUIRED"
  | "EMAIL_INVALID"
  | "PASSWORD_REQUIRED"
  | "PASSWORD_LENGTH"
  | "PASSWORD_TOO_LONG"
  | "REQUEST_FAILED"
  | "SESSION_EXPIRED"
  | "FORBIDDEN"
  | "CONFLICT"
  | "SERVER_ERROR"
  | "INVALID_RESPONSE"
  | "INVALID_USER_DATA";

export class AdminUsersError extends Error {
  constructor(
    public readonly code: AdminUsersErrorCode,
    message?: string,
  ) {
    super(message ?? code);

    this.name = "AdminUsersError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}