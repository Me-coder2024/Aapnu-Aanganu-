"use client";
import { TIME_SLOTS, packageLabel } from "@/lib/booking/packages";
import { useState, useTransition, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { bookingSchema, makeBookingSchema } from "@/lib/booking/schema";
import { buildBookingMessage, buildWhatsAppUrl } from "@/lib/booking/whatsapp";
import {
  submitBooking,
  markWhatsAppOpened,
  type SubmitResult,
} from "./actions";
import { track } from "@/lib/analytics/client";
type Values = z.input<typeof bookingSchema>;
const labels = {
  name: ["Full name", "પૂરું નામ"],
  phone: ["Phone (+91)", "ફોન (+91)"],
  email: ["Email", "ઈમેલ"],
  eventDate: ["Event date", "તારીખ"],
  timeSlot: ["Package", "પેકેજ"],
  guests: ["Number of guests", "મહેમાનોની સંખ્યા"],
  occasion: ["Occasion", "પ્રસંગ"],
  seating: ["Seating preference", "બેઠકની પસંદગી"],
  menuPref: ["Menu preference", "મેનુની પસંદગી"],
  notes: ["Special requests", "ખાસ વિનંતી"],
};
export function BookingForm({
  prefill = {},
  rules = { min_guests: 10, max_guests: 150 },
}: {
  prefill?: { name?: string; phone?: string; date?: string };
  rules?: { min_guests: number; max_guests: number };
}) {
  const [gu, setGu] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<Extract<
    SubmitResult,
    { ok: true }
  > | null>(null);
  const started = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const {
    register,
    handleSubmit,
    setError: fieldError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(
      makeBookingSchema(rules.min_guests, rules.max_guests),
    ),
    defaultValues: {
      name: prefill.name || "",
      phone: prefill.phone || "",
      eventDate: prefill.date || "",
      guests: rules.min_guests,
      timeSlot: "lunch",
      occasion: "family",
      seating: "no-preference",
      menuPref: "unlimited-thali",
    },
  });
  const open = (result: Extract<SubmitResult, { ok: true }>) => {
    track("whatsapp_redirect");
    void markWhatsAppOpened(result.reference, result.token);
    window.location.assign(
      buildWhatsAppUrl(
        buildBookingMessage({
          reference: result.reference,
          ...result.whatsappSummary,
        }),
        result.whatsappNumber,
      ),
    );
  };
  const submit = (values: Values) => {
    setError("");
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined) fd.set(k, String(v));
    });
    startTransition(async () => {
      const result = await submitBooking(fd);
      if (!result.ok) {
        setError(result.error);
        Object.entries(result.fieldErrors || {}).forEach(([key, message]) =>
          fieldError(key as keyof Values, { message }),
        );
        return;
      }
      setSuccess(result);
      track("booking_submitted");
      timer.current = setTimeout(() => open(result), 1500);
    });
  };
  if (success)
    return (
      <section className="form-card" role="status">
        <span className="eyebrow">YOUR REQUEST IS SAVED</span>
        <h2 className="text-4xl">Thank you, {success.whatsappSummary.name}.</h2>
        <p>
          Reference: <strong>{success.reference}</strong>
        </p>
        <p>
          {success.whatsappSummary.guests} guests ·{" "}
          {success.whatsappSummary.date} ·{" "}
          {packageLabel(success.whatsappSummary.slot, gu)}
        </p>
        <p>
          Your request is saved even if you don’t send the WhatsApp message. Our
          team will confirm availability. Opening WhatsApp…
        </p>
        <button
          className="button"
          onClick={() => {
            clearTimeout(timer.current);
            open(success);
          }}
        >
          Open WhatsApp ↗
        </button>
      </section>
    );
  const label = (key: keyof typeof labels) => labels[key][gu ? 1 : 0];
  const err = (key: keyof Values) =>
    errors[key] && (
      <span id={`${key}-error`} className="field-error" role="alert">
        {gu ? "કૃપા કરીને આ માહિતી તપાસો. " : ""}
        {String(errors[key]?.message)}
      </span>
    );
  const props = (key: keyof Values) => ({
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });
  return (
    <>
      <div className="flex justify-end mb-5">
        <button className="button" type="button" onClick={() => setGu(!gu)}>
          {gu ? "English" : "ગુજરાતી"}
        </button>
      </div>
      <form
        noValidate
        className="form-grid form-card"
        onFocus={() => {
          if (!started.current) {
            started.current = true;
            track("booking_started");
          }
        }}
        onSubmit={(event) =>
          void handleSubmit(submit, (e) =>
            Object.keys(e).forEach((field) =>
              track("booking_field_error", { field }),
            ),
          )(event)
        }
      >
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" {...register("website")} />
          </label>
        </div>
        <label>
          {label("name")} *
          <input autoComplete="name" {...register("name")} {...props("name")} />
          {err("name")}
        </label>
        <label>
          {label("phone")} *
          <input
            autoComplete="tel"
            inputMode="tel"
            {...register("phone")}
            {...props("phone")}
          />
          {err("phone")}
        </label>
        <label>
          {label("email")}
          <input
            type="email"
            autoComplete="email"
            {...register("email")}
            {...props("email")}
          />
          {err("email")}
        </label>
        <label>
          {label("eventDate")} *
          <input
            type="date"
            min={new Intl.DateTimeFormat("en-CA", {
              timeZone: "Asia/Kolkata",
            }).format(new Date())}
            {...register("eventDate")}
            {...props("eventDate")}
          />
          {err("eventDate")}
        </label>
        <label>
          {label("timeSlot")} *
          <select {...register("timeSlot")}>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {packageLabel(slot, gu)}
              </option>
            ))}
          </select>
          {err("timeSlot")}
        </label>
        <label>
          {label("guests")} *
          <input
            type="number"
            min={rules.min_guests}
            max={rules.max_guests}
            {...register("guests")}
            {...props("guests")}
          />
          {err("guests")}
        </label>
        <label>
          {label("occasion")} *
          <select {...register("occasion")}>
            {["family", "corporate", "birthday", "friends", "other"].map(
              (v, i) => (
                <option key={v} value={v}>
                  {gu
                    ? ["પરિવાર", "કોર્પોરેટ", "જન્મદિવસ", "મિત્રો", "અન્ય"][i]
                    : v}
                </option>
              ),
            )}
          </select>
        </label>
        <label>
          {label("seating")} *
          <select {...register("seating")}>
            {["open-air", "indoor", "no-preference"].map((v, i) => (
              <option key={v} value={v}>
                {gu ? ["ખુલ્લી જગ્યા", "અંદર", "કોઈ પસંદગી નહીં"][i] : v}
              </option>
            ))}
          </select>
        </label>
        <label className="full">
          {label("menuPref")}
          <select {...register("menuPref")}>
            <option value="unlimited-thali">
              {gu ? "અનલિમિટેડ ગુજરાતી થાળી" : "Unlimited Gujarati Thali"}
            </option>
            <option value="custom">{gu ? "ખાસ મેનુ" : "Custom menu"}</option>
          </select>
        </label>
        <label className="full">
          {label("notes")}
          <textarea rows={3} maxLength={500} {...register("notes")} />
          {err("notes")}
        </label>
        {error && (
          <p role="alert" className="field-error full">
            {error}
          </p>
        )}
        <div className="full">
          <button className="button" disabled={pending}>
            {pending
              ? gu
                ? "સાચવી રહ્યા છીએ…"
                : "Saving…"
              : gu
                ? "વિનંતી સાચવો અને WhatsApp ખોલો"
                : "Save request & open WhatsApp ↗"}
          </button>
          <p className="text-xs">
            {gu
              ? "ઓનલાઇન ચુકવણી નથી. અમારી ટીમ ઉપલબ્ધતાની પુષ્ટિ કરશે."
              : "No online payment. Our team will confirm your date and availability."}
          </p>
        </div>
      </form>
    </>
  );
}
