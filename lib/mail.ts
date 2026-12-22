export interface Draft {
  subject: string;
  body: string;
}

/** Opens the visitor's own mail app with everything filled in. */
export const mailto = (to: string, { subject, body }: Draft) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`;

/** The same message in Gmail, for people with no mail app set up. */
export const gmail = (to: string, { subject, body }: Draft) =>
  `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to, su: subject, body })}`;
