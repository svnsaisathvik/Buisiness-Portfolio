// Delivers a form straight to my inbox through Web3Forms (free form-to-email service).
// The access key in profile.json is public by design: it can only send to my inbox.
import profile from "../data/profile.json";

const ENDPOINT = "https://api.web3forms.com/submit";

export const canSendDirectly = Boolean(profile.formKey);

export const looksLikeEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());

// `fields` become the rows of the email. If `replyTo` is an email address it is
// used as the reply-to, so pressing "Reply" in Gmail answers the visitor directly.
// Resolves when delivered, throws otherwise.
export async function sendToInbox({ subject, fromName, replyTo = "", fields }) {
  const payload = {
    access_key: profile.formKey,
    subject,
    from_name: `${fromName} (via website)`,
    ...fields,
  };
  if (looksLikeEmail(replyTo)) payload.email = replyTo.trim();

  // sent as form data (not JSON) so the browser skips the extra CORS pre-check request
  const body = new FormData();
  Object.entries(payload).forEach(([key, value]) => body.append(key, value));

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Accept: "application/json" },
    body,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.success) throw new Error(result.message || "Send failed");
}
