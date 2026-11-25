"use client";

import {
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import { useTranslations } from "next-intl";

import type {
  AdminWebUser,
} from "@/core/admin/users/domain/AdminWebUser";

export interface AdminUserFormValues {
  username: string;
  email: string;
  nombre: string;
  apellido: string;
  password: string;
  confirmPassword: string;
}

interface AdminUserFormModalProps {
  user: AdminWebUser | null;
  onClose: () => void;
  onSubmit: (values: AdminUserFormValues) => Promise<void>;
}

const EMPTY_FORM: AdminUserFormValues = {
  username: "",
  email: "",
  nombre: "",
  apellido: "",
  password: "",
  confirmPassword: "",
};

function getInitialValues(
  user: AdminWebUser | null,
): AdminUserFormValues {
  if (!user) {
    return { ...EMPTY_FORM };
  }

  return {
    username: user.username,
    email: user.email,
    nombre: user.nombre ?? "",
    apellido: user.apellido ?? "",
    password: "",
    confirmPassword: "",
  };
}

export default function AdminUserFormModal({
  user,
  onClose,
  onSubmit,
}: AdminUserFormModalProps) {
  const t = useTranslations("Admin.users");

  const [values, setValues] = useState<AdminUserFormValues>(
    () => getInitialValues(user),
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editing = user !== null;

  function updateField(
    field: keyof AdminUserFormValues,
    value: string,
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError(null);

    if (values.password !== values.confirmPassword) {
      setError(t("validation.passwordMismatch"));
      return;
    }

    if (!editing && !values.password) {
      setError(t("validation.passwordRequired"));
      return;
    }

    if (values.password && values.password.length < 8) {
      setError(t("validation.passwordLength"));
      return;
    }

    if (
      values.password &&
      new TextEncoder().encode(values.password).length > 72
    ) {
      setError(t("validation.passwordTooLong"));
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit(values);
    } catch {
      setError(t("errors.actionFailed"));
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-800 focus:ring-2 focus:ring-neutral-200 disabled:opacity-60";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-neutral-700";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <section
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-user-modal-title"
      >
        <div className="flex items-start justify-between border-b border-neutral-200 px-6 py-5">
          <div>
            <h2
              id="admin-user-modal-title"
              className="text-xl font-semibold text-neutral-900"
            >
              {editing ? t("form.editTitle") : t("form.createTitle")}
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              {editing
                ? t("form.editDescription")
                : t("form.createDescription")}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label={t("form.close")}
            className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-50"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 px-6 py-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                className={labelClass}
                htmlFor="admin-user-username"
              >
                {t("form.username")}
              </label>

              <input
                id="admin-user-username"
                className={inputClass}
                value={values.username}
                onChange={(event) =>
                  updateField("username", event.target.value)
                }
                autoComplete="username"
                minLength={3}
                maxLength={64}
                required
                disabled={submitting}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                className={labelClass}
                htmlFor="admin-user-email"
              >
                {t("form.email")}
              </label>

              <input
                id="admin-user-email"
                type="email"
                className={inputClass}
                value={values.email}
                onChange={(event) =>
                  updateField("email", event.target.value)
                }
                autoComplete="email"
                required
                disabled={submitting}
              />
            </div>

            <div>
              <label
                className={labelClass}
                htmlFor="admin-user-name"
              >
                {t("form.firstName")}
              </label>

              <input
                id="admin-user-name"
                className={inputClass}
                value={values.nombre}
                onChange={(event) =>
                  updateField("nombre", event.target.value)
                }
                autoComplete="given-name"
                disabled={submitting}
              />
            </div>

            <div>
              <label
                className={labelClass}
                htmlFor="admin-user-surname"
              >
                {t("form.lastName")}
              </label>

              <input
                id="admin-user-surname"
                className={inputClass}
                value={values.apellido}
                onChange={(event) =>
                  updateField("apellido", event.target.value)
                }
                autoComplete="family-name"
                disabled={submitting}
              />
            </div>

            <div className="sm:col-span-2">
              <div className="mb-1.5">
                <label
                  className={labelClass}
                  htmlFor="admin-user-password"
                >
                  {t("form.password")}
                </label>

                {editing && (
                  <p className="-mt-1 mb-2 text-xs text-neutral-500">
                    {t("form.passwordOptional")}
                  </p>
                )}
              </div>

              <input
                id="admin-user-password"
                type="password"
                className={inputClass}
                value={values.password}
                onChange={(event) =>
                  updateField("password", event.target.value)
                }
                autoComplete="new-password"
                minLength={8}
                disabled={submitting}
                required={!editing}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                className={labelClass}
                htmlFor="admin-user-confirm-password"
              >
                {t("form.confirmPassword")}
              </label>

              <input
                id="admin-user-confirm-password"
                type="password"
                className={inputClass}
                value={values.confirmPassword}
                onChange={(event) =>
                  updateField("confirmPassword", event.target.value)
                }
                autoComplete="new-password"
                disabled={submitting}
                required={!editing || Boolean(values.password)}
              />
            </div>

            {error && (
              <div
                className="sm:col-span-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
              >
                {error}
              </div>
            )}

            {!editing && (
              <p className="sm:col-span-2 text-xs text-neutral-500">
                {t("form.newUserRoleNotice")}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-neutral-200 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
            >
              {t("form.cancel")}
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? t("form.saving")
                : editing
                  ? t("form.saveChanges")
                  : t("form.createUser")}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}