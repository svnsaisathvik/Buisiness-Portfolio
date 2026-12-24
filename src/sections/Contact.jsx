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
const EMPTY = { name: "", reach: "", message: "" };

function Contact() {
  const formRef = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [topics, setTopics] = useState([]);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState("");

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const toggleTopic = (topic) =>
    setTopics((current) =>
      current.includes(topic) ? current.filter((t) => t !== topic) : [...current, topic],
    );

  // No backend: the message is handed to the visitor's email app or WhatsApp, filled in.
  const compose = () => {
    const lines = [`Hi ${profile.shortName},`, "", form.message.trim(), ""];
    if (topics.length) lines.push(`I need help with: ${topics.join(", ")}`);
    lines.push(`Name: ${form.name.trim()}`);
    if (form.reach.trim()) lines.push(`Reach me at: ${form.reach.trim()}`);
    return lines.join("\n");
  };

  const subject = () =>
    `Project enquiry${topics.length ? `: ${topics.join(", ")}` : ""} from ${form.name.trim()}`;

  const sendEmail = (event) => {
    event.preventDefault();
    window.location.href = mailtoHref(subject(), compose());
    setSent("email");
  };

  const sendWhatsapp = () => {
    if (!formRef.current.reportValidity()) return;
    window.open(whatsappHref(compose()), "_blank", "noreferrer");
    setSent("whatsapp");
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
            <form ref={formRef} className="contact__form" onSubmit={sendEmail}>
              <h3 className="contact__form-title">Or send a quick message</h3>

              <div className="field-row">
                <label className="field">
                  <span className="field__label">Your name</span>
                  <input
                    name="name"
                    value={form.name}
                    onChange={update}
                    placeholder="e.g. Priya"
                    required
                    autoComplete="name"
                  />
                </label>
                <label className="field">
                  <span className="field__label">
                    Email or phone <i>optional</i>
                  </span>
                  <input
                    name="reach"
                    value={form.reach}
                    onChange={update}
                    placeholder="How should I reply?"
                    autoComplete="email"
                  />
                </label>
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
                  onChange={update}
                  placeholder="e.g. We track orders in three spreadsheets and things keep getting missed…"
                  required
                />
              </label>

              <div className="contact__submit">
                <button type="submit" className="btn btn--solid">
                  <MailIcon size={16} /> Send by email
                </button>
                {hasWhatsapp && (
                  <button type="button" className="btn btn--whatsapp" onClick={sendWhatsapp}>
                    <WhatsappIcon size={16} /> Send on WhatsApp
                  </button>
                )}
              </div>

              <p className="contact__note" aria-live="polite">
                <ShieldIcon size={14} />
                {sent === "email"
                  ? "Your email app should have opened with your message. Just press send."
                  : sent === "whatsapp"
                    ? "WhatsApp should have opened with your message. Just press send."
                    : "Opens your email app or WhatsApp with this filled in. Nothing is stored here."}
              </p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default Contact;
