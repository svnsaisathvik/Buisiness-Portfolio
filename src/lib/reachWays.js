// The ways a visitor can be reached, and the one detail each needs. Used by the
// contact form ("How should I reply?") and the call pop-up ("How should we talk?").
// `name` is the form field it's kept in, `field` is the row name in my email.
const PHONE = {
  name: "phone",
  type: "tel",
  inputMode: "tel",
  autoComplete: "tel",
  placeholder: "e.g. +91 98765 43210",
  // digits, spaces, brackets and dashes, with an optional leading +
  pattern: String.raw`\+?[0-9][0-9 \(\)\-]{8,18}`,
  title: "A phone number, e.g. +91 98765 43210",
};

const EMAIL = {
  name: "email",
  type: "email",
  autoComplete: "email",
  placeholder: "e.g. priya@yourshop.com",
};

const OTHER = { name: "other", type: "text" };

export const REPLY_WAYS = {
  Email: { ...EMAIL, label: "Your email", field: "email" },
  "Phone call": { ...PHONE, label: "Your phone number", field: "phone" },
  WhatsApp: { ...PHONE, label: "Your WhatsApp number", field: "whatsapp" },
  "Something else": {
    ...OTHER,
    label: "Where should I reply?",
    placeholder: "e.g. Instagram @yourshop",
    field: "how to reply",
  },
};

export const CALL_WAYS = {
  "Phone call": { ...PHONE, label: "Your phone number", field: "phone" },
  "WhatsApp call": { ...PHONE, label: "Your WhatsApp number", field: "whatsapp" },
  "Google Meet": { ...EMAIL, label: "Your email (for the Meet invite)", field: "email" },
  "Something else": {
    ...OTHER,
    label: "How should I reach you?",
    placeholder: "e.g. Zoom, with your email",
    field: "how to reach",
  },
};

// starting values for the fields above
export const EMPTY_REACH = { phone: "", email: "", other: "" };
