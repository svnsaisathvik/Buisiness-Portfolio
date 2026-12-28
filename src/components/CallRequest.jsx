import { useEffect, useRef, useState } from "react";
import "../sections/Contact.css"; // shares the .field / .topic form styles
import "./CallRequest.css";
import profile from "../data/profile.json";
import { mailtoHref, onCallRequest } from "../lib/contact";
import { sendToInbox } from "../lib/sendForm";
import { setScrollLocked } from "../lib/smoothScroll";
import { CALL_WAYS, EMPTY_REACH } from "../lib/reachWays";
import { ReachInput, WayPicker } from "./ReachFields";
import { CalendarIcon, CheckIcon, CloseIcon, ShieldIcon } from "./Icons";

const WAY_NAMES = Object.keys(CALL_WAYS);
const SLOTS = ["Weekday mornings", "Weekday afternoons", "Weekday evenings", "Weekends"];
const EMPTY = { name: "", ...EMPTY_REACH, when: "", about: "" };

// "Book a free call" pop-up. Opened from any booking button (lib/contact.js);
// the request is delivered straight to my inbox, no email app needed.
function CallRequest() {
  const dialogRef = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [way, setWay] = useState(WAY_NAMES[0]);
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
      setWay(WAY_NAMES[0]);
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

  const contact = CALL_WAYS[way];
  const reach = form[contact.name].trim();

  const summary = () =>
    [
      `Hi ${profile.shortName}, I'd like to book a free 15-minute call.`,
      "",
      `Name: ${form.name.trim()}`,
      `Best way: ${way}`,
      `${contact.label}: ${reach}`,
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
        replyTo: reach,
        fields: {
          name: form.name.trim(),
          "call via": way,
          [contact.field]: reach,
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

            <WayPicker
              legend="How should we talk?"
              ways={CALL_WAYS}
              value={way}
              onChange={setWay}
            />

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
              {/* changes with the way picked above: phone number, email, or "how?" */}
              <ReachInput way={contact} value={form[contact.name]} onChange={edit} />
            </div>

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
