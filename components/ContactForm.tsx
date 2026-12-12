"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useEffect } from "react";
import { sendEnquiry } from "@/app/contact/actions";
import { track } from "@/lib/analytics/client";
function Submit() {
  const { pending } = useFormStatus();
  return (
    <button className="button" disabled={pending}>
      {pending ? "Sending…" : "Send an enquiry ↗"}
    </button>
  );
}
export function ContactForm() {
  const [state, action] = useActionState(sendEnquiry, {
    ok: false,
    message: "",
  });
  useEffect(() => {
    if (state.ok) track("enquiry_submitted");
  }, [state]);
  return state.ok ? (
    <div className="notice" role="status">
      {state.message}
    </div>
  ) : (
    <form className="form-grid form-card" action={action}>
      <h2 className="text-3xl full">Drop us a note.</h2>
      <label>
        Name
        <input name="name" required autoComplete="name" minLength={2} />
      </label>
      <label>
        Phone
        <input name="phone" type="tel" required autoComplete="tel" />
      </label>
      <label className="full">
        What’s on your mind?
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={1000}
          rows={5}
        />
      </label>
      <input
        name="website"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
      />
      {state.message && (
        <p role="alert" className="full field-error">
          {state.message}
        </p>
      )}
      <Submit />
    </form>
  );
}
