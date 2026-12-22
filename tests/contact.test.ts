import assert from "node:assert/strict";
import { test } from "node:test";
import { gmail, mailto } from "../lib/mail.ts";
import { vcard } from "../lib/vcard.ts";

const person = {
  name: "Ada Mary Example",
  role: "Developer; editor, writer",
  email: "ada@example.com",
  city: "Cebu",
  country: "Philippines",
  socials: [
    { label: "GitHub", handle: "ada", url: "https://github.com/ada" },
    { label: "LinkedIn", handle: "", url: "" },
  ],
};

test("a vCard splits the name, escapes punctuation and skips blanks", () => {
  const card = vcard(person, "https://example.com");
  const lines = card.split("\r\n");
  assert.equal(lines[0], "BEGIN:VCARD");
  assert.ok(lines.includes("N:Example;Ada Mary;;;"));
  assert.ok(lines.includes("TITLE:Developer\\; editor\\, writer"));
  assert.ok(lines.includes("URL;TYPE=GitHub:https://github.com/ada"));
  assert.ok(!card.includes("LinkedIn"));
  assert.equal(lines.at(-2), "END:VCARD");
});

test("mail links keep every character of the message", () => {
  const draft = { subject: "Site & app?", body: "Hi,\nbudget: 100% = yes #1" };
  const url = new URL(mailto("ada@example.com", draft));
  assert.equal(url.searchParams.get("subject"), draft.subject);
  assert.equal(url.searchParams.get("body"), draft.body.replace("\n", "\r\n"));
  assert.equal(new URL(gmail("ada@example.com", draft)).searchParams.get("body"), draft.body);
});
