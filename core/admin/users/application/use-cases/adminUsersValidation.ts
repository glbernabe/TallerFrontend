import { AdminUsersError } from "../errors/AdminUsersError";

export function validateUserId(userId: number): void {
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new AdminUsersError("INVALID_USER_ID");
  }
}

export function validateUsername(username: string): void {
  const value = username.trim();

  if (!value) {
    throw new AdminUsersError("USERNAME_REQUIRED");
  }

  if (value.length < 3 || value.length > 64) {
    throw new AdminUsersError("USERNAME_LENGTH");
  }
}

export function validateEmail(email: string): void {
  const value = email.trim();

  if (!value) {
    throw new AdminUsersError("EMAIL_REQUIRED");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(value)) {
    throw new AdminUsersError("EMAIL_INVALID");
  }
}

export function validatePassword(
  password: string,
  required: boolean,
): void {
  if (!password && required) {
    throw new AdminUsersError("PASSWORD_REQUIRED");
  }

  if (!password) {
    return;
  }

  if (password.length < 8) {
    throw new AdminUsersError("PASSWORD_LENGTH");
  }

  const passwordBytes = new TextEncoder().encode(password).length;

  if (passwordBytes > 72) {
    throw new AdminUsersError("PASSWORD_TOO_LONG");
  }
}