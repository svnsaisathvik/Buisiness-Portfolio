// Every "get in touch" link on the site is built here, from data/profile.json.
import profile from "../data/profile.json";

export function mailtoHref(subject = "", body = "") {
  const params = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${profile.email}${params.length ? `?${params.join("&")}` : ""}`;
}

export const hasWhatsapp = Boolean(profile.whatsapp);

// "917416226695" -> "+91 74162 26695" (Indian numbers); anything else -> "+<digits>"
export const whatsappDisplay = (() => {
  const digits = String(profile.whatsapp || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return digits ? `+${digits}` : "";
})();

export function whatsappHref(
  text = "Hi Sathvik! I found your website and I'd like to talk about a project.",
) {
  return `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}`;
}

// Every "Book a free call" button, in order of preference:
// 1. "booking" in profile.json set to a Calendly (or similar) link: opens it.
// 2. "formKey" set: opens the call-request pop-up (components/CallRequest.jsx),
//    which sends the request straight to my inbox.
// 3. neither: opens the visitor's email app with a request filled in.
export const bookingIsLink = Boolean(profile.booking);

const CALL_EVENT = "call-request:open";
export const openCallRequest = () => window.dispatchEvent(new Event(CALL_EVENT));
export const onCallRequest = (handler) => {
  window.addEventListener(CALL_EVENT, handler);
  return () => window.removeEventListener(CALL_EVENT, handler);
};

export const bookingHref = profile.booking
  ? profile.booking
  : mailtoHref(
      "Free 15-minute call",
      "Hi Sathvik,\n\nI'd like to book a free 15-minute call.\n\nWhat I need help with:\n\n\nTimes that work for me:\n\n",
    );

// props to spread on an <a>: external links open in a new tab
export const bookingLinkProps = bookingIsLink
  ? { href: bookingHref, target: "_blank", rel: "noreferrer" }
  : profile.formKey
    ? {
        href: "#contact",
        "aria-haspopup": "dialog",
        onClick: (event) => {
          event.preventDefault();
          openCallRequest();
        },
      }
    : { href: bookingHref };
