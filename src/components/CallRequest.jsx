import { useEffect, useRef, useState } from "react";
import "../sections/Contact.css"; // shares the .field / .topic form styles
import "./CallRequest.css";
import profile from "../data/profile.json";
import { mailtoHref, onCallRequest } from "../lib/contact";
import { sendToInbox } from "../lib/sendForm";
import { setScrollLocked } from "../lib/smoothScroll";
import { CalendarIcon, CheckIcon, CloseIcon, ShieldIcon } from "./Icons";

const WAYS = ["Phone call", "WhatsApp call", "Google Meet"];
const SLOTS = ["Weekday mornings", "Weekday afternoons", "Weekday evenings", "Weekends"];
const EMPTY = { name: "", reach: "", when: "", about: "" };

// "Book a free call" pop-up. Opened from any booking button (lib/contact.js);
// the request is delivered straight to my inbox, no email app needed.
function CallRequest() {
  const dialogRef = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [way, setWay] = useState(WAYS[0]);
  const [slots, setSlots] = useState([]);
  const [botcheck, setBotcheck] = useState(false);
  const [status, setStatus] = useState(""); // "" | "sending" | "sent" | "error"

  useEffect(
    () =>
      onCallRequest(() => {
        const dialog = dialogRef.current;
        if (!dialog || dialog.open) return;
        dialog.showModal();
        setScrollLocked(true);
      }),
    [],
  );

  const close = () => dialogRef.current?.close();

  // runs for every way of closing: the X, Esc, the backdrop, "Done"
  const handleClose = () => {
    setScrollLocked(false);
    if (status === "sent") {
      setForm(EMPTY);
      setWay(WAYS[0]);
      setSlots([]);
    }
    if (status !== "sending") setStatus("");
  };

  // a click on the dialog element itself (not its content) is a click on the backdrop
  const handleBackdrop = (event) => {
    if (event.target === dialogRef.current) close();
  };

  const edit = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    if (status === "error") setStatus("");
  };

  const toggleSlot = (slot) =>
    setSlots((current) =>
      current.includes(slot) ? current.filter((s) => s !== slot) : [...current, slot],
    );

  const summary = () =>
    [
      `Hi ${profile.shortName}, I'd like to book a free 15-minute call.`,
      "",
      `Name: ${form.name.trim()}`,
      `Reach me at: ${form.reach.trim()}`,
      `Best way: ${way}`,
      `Good times: ${slots.length ? slots.join(", ") : "Any"}`,
      form.when.trim() ? `Specific times: ${form.when.trim()}` : null,
      form.about.trim() ? `About: ${form.about.trim()}` : null,
    ]
      .filter((line) => line !== null)
      .join("\n");

  const submit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;
    if (botcheck) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      await sendToInbox({
        subject: `Call request: ${form.name.trim()} (${way})`,
        fromName: form.name.trim(),
        replyTo: form.reach.trim(),
        fields: {
          name: form.name.trim(),
          "reply to": form.reach.trim(),
          "call via": way,
          "good times": slots.length ? slots.join(", ") : "Any",
          "specific times": form.when.trim() || "Not given",
          about: form.about.trim() || "Not given",
        },
      });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="call-dialog"
      aria-labelledby="call-dialog-title"
      onClose={handleClose}
      onClick={handleBackdrop}
      data-lenis-prevent
    >
      <div className="call-dialog__inner">
        <button type="button" className="call-dialog__x" onClick={close} aria-label="Close">
          <CloseIcon size={18} />
        </button>

        {status === "sent" ? (
          <div className="call-dialog__done" role="status">
            <span className="call-dialog__done-icon">
              <CheckIcon size={28} />
            </span>
            <h2 id="call-dialog-title" className="call-dialog__title">
              Request sent
            </h2>
            <p className="call-dialog__lede">
              Thanks{form.name.trim() ? `, ${form.name.trim().split(" ")[0]}` : ""}! I usually reply
              the same day to confirm a time that works for you.
            </p>
            <button type="button" className="btn btn--solid" onClick={close} autoFocus>
              Done
            </button>
          </div>
        ) : (
          <form className="call-dialog__form" onSubmit={submit}>
            <div className="call-dialog__head">
              <span className="call-dialog__icon">
                <CalendarIcon size={22} />
              </span>
              <div>
                <h2 id="call-dialog-title" className="call-dialog__title">
                  Book a free 15-min call
                </h2>
                <p className="call-dialog__lede">
                  Tell me when suits you and I&rsquo;ll confirm a time. No preparation needed.
                </p>
              </div>
            </div>

            <div className="field-row">
              <label className="field">
                <span className="field__label">Your name</span>
                <input
                  name="name"
                  value={form.name}
                  onChange={edit}
                  placeholder="e.g. Priya"
                  autoComplete="name"
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">Email or phone</span>
                <input
                  name="reach"
                  value={form.reach}
                  onChange={edit}
                  placeholder="So I can confirm"
                  autoComplete="email"
                  required
                />
              </label>
            </div>

            <fieldset className="field">
              <legend className="field__label">How should we talk?</legend>
              <div className="topics" role="radiogroup" aria-label="How should we talk?">
                {WAYS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={way === option}
                    className={`topic ${way === option ? "is-on" : ""}`}
                    onClick={() => setWay(option)}
                  >
                    {way === option && <CheckIcon size={13} />}
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="field">
              <legend className="field__label">
                When suits you? <i>pick any</i>
              </legend>
              <div className="topics">
                {SLOTS.map((slot) => {
                  const on = slots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={on}
                      className={`topic ${on ? "is-on" : ""}`}
                      onClick={() => toggleSlot(slot)}
                    >
                      {on && <CheckIcon size={13} />}
                      {slot}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label className="field">
              <span className="field__label">
                Any specific times? <i>optional</i>
              </span>
              <input
                name="when"
                value={form.when}
                onChange={edit}
                placeholder="e.g. Tuesday after 6 pm"
              />
            </label>

            <label className="field">
              <span className="field__label">
                What&rsquo;s it about? <i>optional</i>
              </span>
              <textarea
                name="about"
                rows={3}
                value={form.about}
                onChange={edit}
                placeholder="A line or two is plenty"
              />
            </label>

            <input
              type="checkbox"
              name="botcheck"
              className="contact__honeypot"
              tabIndex={-1}
              aria-hidden="true"
              checked={botcheck}
              onChange={(e) => setBotcheck(e.target.checked)}
            />

            <button
              type="submit"
              className="btn btn--solid call-dialog__submit"
              disabled={status === "sending"}
              aria-busy={status === "sending"}
            >
              <CalendarIcon size={16} />
              {status === "sending" ? "Sending…" : "Request my call"}
            </button>

            <p
              className={`contact__note ${status === "error" ? "is-error" : ""}`}
              aria-live="polite"
            >
              <ShieldIcon size={14} />
              {status === "error" ? (
                <span>
                  That didn&rsquo;t go through. Please try again, or{" "}
                  <a href={mailtoHref("Free 15-minute call", summary())}>email me instead</a>.
                </span>
              ) : (
                "Goes straight to my inbox. Free, and no obligation."
              )}
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}

export default CallRequest;
