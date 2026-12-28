import { useRef, useState } from "react";
import "./Contact.css";
import profile from "../data/profile.json";
import Reveal from "../components/Reveal";
import {
  bookingIsLink,
  bookingLinkProps,
  hasWhatsapp,
  mailtoHref,
  whatsappDisplay,
  whatsappHref,
} from "../lib/contact";
import { canSendDirectly, sendToInbox } from "../lib/sendForm";
import { EMPTY_REACH, REPLY_WAYS } from "../lib/reachWays";
import { ReachInput, WayPicker } from "../components/ReachFields";
import {
  ArrowUpRight,
  CalendarIcon,
  CheckIcon,
  CopyIcon,
  MailIcon,
  ShieldIcon,
  WhatsappIcon,
} from "../components/Icons";

const TOPICS = ["Website", "Data & records", "Automation", "AI feature", "Not sure yet"];
const EMPTY = { name: "", ...EMPTY_REACH, message: "" };
const FIRST_WAY = Object.keys(REPLY_WAYS)[0];

function Contact() {
  const formRef = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [topics, setTopics] = useState([]);
  const [way, setWay] = useState(FIRST_WAY);
  const reply = REPLY_WAYS[way];
  const reach = form[reply.name].trim();
  const [copied, setCopied] = useState(false);
  // "" | "sending" | "sent" | "error" | "whatsapp" | "email-app"
  const [status, setStatus] = useState("");
  // hidden "botcheck" box: people never see it, spam bots tick it
  const [botcheck, setBotcheck] = useState(false);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const toggleTopic = (topic) =>
    setTopics((current) =>
      current.includes(topic) ? current.filter((t) => t !== topic) : [...current, topic],
    );

  // Builds the plain-text message (used for WhatsApp and the email-app fallback).
  const compose = () => {
    const lines = [`Hi ${profile.shortName},`, "", form.message.trim(), ""];
    if (topics.length) lines.push(`I need help with: ${topics.join(", ")}`);
    lines.push(`Name: ${form.name.trim()}`);
    lines.push(`Reply by: ${way} (${reach})`);
    return lines.join("\n");
  };

  const subject = () =>
    `Project enquiry${topics.length ? `: ${topics.join(", ")}` : ""} from ${form.name.trim()}`;

  const sendMessage = async (event) => {
    event.preventDefault();
    if (status === "sending") return;

    // no Web3Forms key configured: fall back to the visitor's email app
    if (!canSendDirectly) {
      window.location.href = mailtoHref(subject(), compose());
      setStatus("email-app");
      return;
    }

    // a bot ticked the hidden box: pretend it worked, send nothing
    if (botcheck) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      await sendToInbox({
        subject: subject(),
        fromName: form.name.trim(),
        replyTo: reach,
        fields: {
          name: form.name.trim(),
          "reply by": way,
          [reply.field]: reach,
          "needs help with": topics.length ? topics.join(", ") : "Not specified",
          message: form.message.trim(),
        },
      });
      setStatus("sent");
      setForm(EMPTY);
      setTopics([]);
      setWay(FIRST_WAY);
    } catch {
      setStatus("error");
    }
  };

  const sendWhatsapp = () => {
    if (!formRef.current.reportValidity()) return;
    window.open(whatsappHref(compose()), "_blank", "noreferrer");
    setStatus("whatsapp");
  };

  // typing again after a send clears the old success/error line
  const edit = (event) => {
    update(event);
    if (status && status !== "sending") setStatus("");
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = mailtoHref();
    }
  };

  return (
    <section id="contact" className="section band--dark contact-band">
      <div className="contact-band__glow" aria-hidden="true" />
      <div className="container">
        <Reveal className="contact-head">
          <img
            src={profile.avatar}
            alt=""
            className="contact-head__avatar"
            width="72"
            height="72"
            loading="lazy"
          />
          <span className="kicker">Let&rsquo;s talk</span>
          <h2 className="display contact-head__title">
            Got a task that&rsquo;s eating your time? <em>Let&rsquo;s fix it.</em>
          </h2>
          <p className="lede">
            Tell me what&rsquo;s slowing you down. I&rsquo;ll reply with honest advice, even if the
            answer is that you don&rsquo;t need me.
          </p>
        </Reveal>

        <div className="contact">
          {/* ---------- ways to reach me ---------- */}
          <div className="contact__ways">
            <Reveal className="way way--call">
              <span className="way__icon">
                <CalendarIcon size={22} />
              </span>
              <div className="way__body">
                <h3>Book a free 15-min call</h3>
                <p>
                  {bookingIsLink
                    ? "Pick a time that suits you. No preparation needed."
                    : canSendDirectly
                      ? "Tell me when suits you and I'll confirm a time. No preparation needed."
                      : "Email me a couple of times that suit you and I'll send an invite."}
                </p>
              </div>
              <a {...bookingLinkProps} className="btn btn--solid btn--sm way__btn">
                {bookingIsLink ? "Pick a time" : "Request a call"} <ArrowUpRight size={14} />
              </a>
            </Reveal>

            {hasWhatsapp && (
              <Reveal className="way way--whatsapp" delay={90}>
                <span className="way__icon">
                  <WhatsappIcon size={22} />
                </span>
                <div className="way__body">
                  <h3>WhatsApp</h3>
                  <p>
                    Quickest for short questions: <strong className="num">{whatsappDisplay}</strong>
                  </p>
                </div>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--whatsapp btn--sm way__btn"
                >
                  Chat now <ArrowUpRight size={14} />
                </a>
              </Reveal>
            )}

            <Reveal className="way way--email" delay={180}>
              <span className="way__icon">
                <MailIcon size={22} />
              </span>
              <div className="way__body">
                <h3>Email</h3>
                <p>
                  <a href={mailtoHref()} className="way__link">
                    {profile.email}
                  </a>
                </p>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm way__btn"
                onClick={copyEmail}
                aria-label="Copy email address"
              >
                {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
              </button>
            </Reveal>
          </div>

          {/* ---------- short form ---------- */}
          <Reveal className="contact__card" delay={120}>
            <form ref={formRef} className="contact__form" onSubmit={sendMessage}>
              <h3 className="contact__form-title">Or send a quick message</h3>

              <WayPicker
                legend="How should I reply?"
                ways={REPLY_WAYS}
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
                    required
                    autoComplete="name"
                  />
                </label>
                {/* changes with the way picked above: email, phone number, or "where?" */}
                <ReachInput way={reply} value={form[reply.name]} onChange={edit} />
              </div>

              <fieldset className="field">
                <legend className="field__label">
                  What do you need help with? <i>pick any</i>
                </legend>
                <div className="topics">
                  {TOPICS.map((topic) => {
                    const on = topics.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        className={`topic ${on ? "is-on" : ""}`}
                        aria-pressed={on}
                        onClick={() => toggleTopic(topic)}
                      >
                        {on && <CheckIcon size={13} />}
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <label className="field">
                <span className="field__label">Tell me a little about it</span>
                <textarea
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={edit}
                  placeholder="e.g. We track orders in three spreadsheets and things keep getting missed…"
                  required
                />
              </label>

              {/* honeypot: hidden from people and screen readers, filled in by bots */}
              <input
                type="checkbox"
                name="botcheck"
                className="contact__honeypot"
                tabIndex={-1}
                aria-hidden="true"
                checked={botcheck}
                onChange={(e) => setBotcheck(e.target.checked)}
              />

              <div className="contact__submit">
                <button
                  type="submit"
                  className="btn btn--solid"
                  disabled={status === "sending"}
                  aria-busy={status === "sending"}
                >
                  {status === "sent" ? <CheckIcon size={16} /> : <MailIcon size={16} />}
                  {status === "sending" ? "Sending…" : status === "sent" ? "Sent" : "Send message"}
                </button>
                {hasWhatsapp && (
                  <button type="button" className="btn btn--whatsapp" onClick={sendWhatsapp}>
                    <WhatsappIcon size={16} /> Send on WhatsApp
                  </button>
                )}
              </div>

              <p
                className={`contact__note ${status === "sent" ? "is-ok" : ""} ${status === "error" ? "is-error" : ""}`}
                aria-live="polite"
              >
                {status === "sent" ? <CheckIcon size={14} /> : <ShieldIcon size={14} />}
                {status === "sent" ? (
                  "Thanks, your message reached me. I usually reply the same day."
                ) : status === "error" ? (
                  <span>
                    That didn&rsquo;t go through. Please try again, or email me at{" "}
                    <a href={mailtoHref(subject(), compose())}>{profile.email}</a>.
                  </span>
                ) : status === "whatsapp" ? (
                  "WhatsApp should have opened with your message. Just press send."
                ) : status === "email-app" ? (
                  "Your email app should have opened with your message. Just press send."
                ) : (
                  "Goes straight to my inbox. Prefer chat? Send it on WhatsApp instead."
                )}
              </p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default Contact;
