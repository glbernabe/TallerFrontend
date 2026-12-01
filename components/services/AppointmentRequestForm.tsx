"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import {
    submitServiceRequest,
} from "@/components/services/submitServiceRequest";

import type {
    AppointmentRequestSubmission,
} from "@/core/service-requests/domain/ServiceRequestSubmission";

type VehicleType = AppointmentRequestSubmission["vehicleType"];
type CustomerType = AppointmentRequestSubmission["customerType"];
type OperationType = AppointmentRequestSubmission["operationType"];
type PreferredTime = AppointmentRequestSubmission["preferredTime"];

type SubmissionState =
    | "idle"
    | "submitting"
    | "success"
    | "error";

const inputClassName = `
    mt-2
    block
    min-h-12
    w-full
    rounded-sm
    border
    border-neutral-300
    bg-white
    px-4
    py-3
    font-text
    text-base
    text-black
    outline-none
    transition-colors
    placeholder:text-neutral-400
    focus:border-[#0078d6]
    focus:ring-2
    focus:ring-[#0078d6]/15
`;

const labelClassName = "block text-sm font-medium text-neutral-800";

const submitButtonClassName = `
    inline-flex
    h-13
    items-center
    justify-center
    rounded
    px-7
    font-sans
    text-base
    font-medium
    leading-6
    text-white
    bg-(--blue-button)
    transition-colors
    duration-150
    ease-out
    hover:bg-(--hover-blue-button)
    active:bg-(--hover-blue-button)
    focus:outline-none
    focus:ring-2
    focus:ring-[#00ADEF]
    focus:ring-offset-2
    disabled:cursor-not-allowed
    disabled:opacity-60
`;

function getLocalDateString(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export default function AppointmentRequestForm() {
    const t = useTranslations("AppointmentPage");

    const [minimumDate] = useState(getLocalDateString);
    const [submissionState, setSubmissionState] =
        useState<SubmissionState>("idle");

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (submissionState === "submitting") {
            return;
        }

        const form = event.currentTarget;
        const formData = new FormData(form);

        const read = (name: string) =>
            String(formData.get(name) ?? "").trim();

        const payload: AppointmentRequestSubmission = {
            vehicleType: read("vehicleType") as VehicleType,
            makeModel: read("makeModel"),
            registration: read("registration"),
            customerType: read("customerType") as CustomerType,
            operationType: read("operationType") as OperationType,
            preferredDate: read("preferredDate"),
            preferredTime: read("preferredTime") as PreferredTime,
            details: read("details"),
            name: read("name"),
            company: read("company") || null,
            phone: read("phone"),
            email: read("email"),
            privacy: formData.get("privacy") === "on",
        };

        setSubmissionState("submitting");

        try {
            await submitServiceRequest(
                "cita-previa",
                payload,
            );

            form.reset();
            setSubmissionState("success");
        } catch {
            setSubmissionState("error");
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-9"
            aria-busy={submissionState === "submitting"}
        >
            <fieldset className="space-y-5">
                <legend className="font-title text-2xl">
                    {t("form.sections.vehicle")}
                </legend>

                <div>
                    <label
                        className={labelClassName}
                        htmlFor="appointment-vehicle-type"
                    >
                        {t("form.fields.vehicleType")} *
                    </label>

                    <select
                        id="appointment-vehicle-type"
                        name="vehicleType"
                        className={inputClassName}
                        defaultValue=""
                        required
                    >
                        <option value="" disabled>
                            {t("form.fields.vehicleTypePlaceholder")}
                        </option>

                        <option value="van">
                            {t("form.vehicleTypes.van")}
                        </option>

                        <option value="truck">
                            {t("form.vehicleTypes.truck")}
                        </option>

                        <option value="bus">
                            {t("form.vehicleTypes.bus")}
                        </option>

                        <option value="fuso">
                            {t("form.vehicleTypes.fuso")}
                        </option>

                        <option value="other">
                            {t("form.vehicleTypes.other")}
                        </option>
                    </select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label
                            className={labelClassName}
                            htmlFor="appointment-make-model"
                        >
                            {t("form.fields.makeModel")} *
                        </label>

                        <input
                            id="appointment-make-model"
                            name="makeModel"
                            autoComplete="off"
                            maxLength={120}
                            className={inputClassName}
                            placeholder={t("form.fields.makeModelPlaceholder")}
                            required
                        />
                    </div>

                    <div>
                        <label
                            className={labelClassName}
                            htmlFor="appointment-registration"
                        >
                            {t("form.fields.registration")} *
                        </label>

                        <input
                            id="appointment-registration"
                            name="registration"
                            autoComplete="off"
                            maxLength={20}
                            className={inputClassName}
                            placeholder={t("form.fields.registrationPlaceholder")}
                            required
                        />
                    </div>
                </div>

                <div>
                    <span className={labelClassName}>
                        {t("form.fields.customerType")} *
                    </span>

                    <div className="mt-3 flex flex-wrap gap-6">
                        {(["yes", "no"] as const).map((customer) => (
                            <label
                                key={customer}
                                className="flex items-center gap-2 text-sm text-neutral-700"
                            >
                                <input
                                    type="radio"
                                    name="customerType"
                                    value={customer}
                                    required
                                    className="size-4 accent-[#0078d6]"
                                />

                                {t(`form.customerTypes.${customer}`)}
                            </label>
                        ))}
                    </div>
                </div>
            </fieldset>

            <fieldset className="space-y-5 border-t border-neutral-200 pt-8">
                <legend className="font-title text-2xl">
                    {t("form.sections.appointment")}
                </legend>

                <div>
                    <label
                        className={labelClassName}
                        htmlFor="appointment-operation-type"
                    >
                        {t("form.fields.operationType")} *
                    </label>

                    <select
                        id="appointment-operation-type"
                        name="operationType"
                        className={inputClassName}
                        defaultValue=""
                        required
                    >
                        <option value="" disabled>
                            {t("form.fields.operationTypePlaceholder")}
                        </option>

                        <option value="maintenance">
                            {t("form.operationTypes.maintenance")}
                        </option>

                        <option value="repair">
                            {t("form.operationTypes.repair")}
                        </option>

                        <option value="diagnosis">
                            {t("form.operationTypes.diagnosis")}
                        </option>

                        <option value="other">
                            {t("form.operationTypes.other")}
                        </option>
                    </select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label
                            className={labelClassName}
                            htmlFor="appointment-date"
                        >
                            {t("form.fields.preferredDate")} *
                        </label>

                        <input
                            id="appointment-date"
                            name="preferredDate"
                            type="date"
                            min={minimumDate}
                            className={inputClassName}
                            required
                        />

                        <p className="mt-2 text-xs leading-5 text-neutral-500">
                            {t("form.fields.preferredDateHint")}
                        </p>
                    </div>

                    <div>
                        <label
                            className={labelClassName}
                            htmlFor="appointment-time"
                        >
                            {t("form.fields.preferredTime")} *
                        </label>

                        <select
                            id="appointment-time"
                            name="preferredTime"
                            className={inputClassName}
                            defaultValue=""
                            required
                        >
                            <option value="" disabled>
                                {t("form.fields.preferredTimePlaceholder")}
                            </option>

                            <option value="morning">
                                {t("form.preferredTimes.morning")}
                            </option>

                            <option value="afternoon">
                                {t("form.preferredTimes.afternoon")}
                            </option>

                            <option value="any">
                                {t("form.preferredTimes.any")}
                            </option>
                        </select>
                    </div>
                </div>

                <div>
                    <label
                        className={labelClassName}
                        htmlFor="appointment-details"
                    >
                        {t("form.fields.details")} *
                    </label>

                    <textarea
                        id="appointment-details"
                        name="details"
                        rows={4}
                        minLength={10}
                        maxLength={4000}
                        className={`${inputClassName} resize-y`}
                        placeholder={t("form.fields.detailsPlaceholder")}
                        required
                    />
                </div>
            </fieldset>

            <fieldset className="space-y-5 border-t border-neutral-200 pt-8">
                <legend className="font-title text-2xl">
                    {t("form.sections.contact")}
                </legend>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label
                            className={labelClassName}
                            htmlFor="appointment-name"
                        >
                            {t("form.fields.name")} *
                        </label>

                        <input
                            id="appointment-name"
                            name="name"
                            autoComplete="name"
                            maxLength={120}
                            className={inputClassName}
                            required
                        />
                    </div>

                    <div>
                        <label
                            className={labelClassName}
                            htmlFor="appointment-company"
                        >
                            {t("form.fields.company")}
                        </label>

                        <input
                            id="appointment-company"
                            name="company"
                            autoComplete="organization"
                            maxLength={160}
                            className={inputClassName}
                        />
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label
                            className={labelClassName}
                            htmlFor="appointment-phone"
                        >
                            {t("form.fields.phone")} *
                        </label>

                        <input
                            id="appointment-phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            maxLength={40}
                            className={inputClassName}
                            required
                        />
                    </div>

                    <div>
                        <label
                            className={labelClassName}
                            htmlFor="appointment-email"
                        >
                            {t("form.fields.email")} *
                        </label>

                        <input
                            id="appointment-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            maxLength={254}
                            className={inputClassName}
                            required
                        />
                    </div>
                </div>
            </fieldset>

            <div className="border-t border-neutral-200 pt-7">
                <div className="flex items-start gap-3">
                    <input
                        id="appointment-privacy"
                        name="privacy"
                        type="checkbox"
                        required
                        className="mt-1 size-4 shrink-0 accent-[#0078d6]"
                    />

                    <label
                        htmlFor="appointment-privacy"
                        className="text-sm leading-6 text-neutral-600"
                    >
                        {t("form.fields.privacyPrefix")}{" "}

                        <Link
                            href="/privacidad"
                            className="underline decoration-neutral-400 underline-offset-4 transition-colors hover:text-black"
                        >
                            {t("form.fields.privacyLink")}
                        </Link>

                        {t("form.fields.privacySuffix")}
                    </label>
                </div>

                <p className="mt-5 text-sm leading-6 text-neutral-500">
                    {t("form.emailNotice")}
                </p>

                <div className="mt-7 flex flex-col items-start gap-4">
                    <button
                        type="submit"
                        disabled={submissionState === "submitting"}
                        className={`${submitButtonClassName} w-full sm:w-auto`}
                    >
                        {submissionState === "submitting"
                            ? t("form.submissionSending")
                            : t("form.submit")}
                    </button>

                    {submissionState === "success" && (
                        <p
                            role="status"
                            className="text-sm leading-6 text-green-700"
                        >
                            {t("form.emailClientNotice")}
                        </p>
                    )}

                    {submissionState === "error" && (
                        <p
                            role="alert"
                            className="text-sm leading-6 text-red-700"
                        >
                            {t("form.submissionError")}
                        </p>
                    )}

                    <p className="text-xs leading-5 text-neutral-500">
                        {t("form.requiredNote")}
                    </p>
                </div>
            </div>
        </form>
    );
}