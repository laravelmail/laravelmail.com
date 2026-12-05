import { test } from "node:test";
import assert from "node:assert/strict";
import { extractEmail, segmentPlaceholders } from "../src/components/chat/email-extract.js";

test("extracts subject/body JSON with prose around it", () => {
  const input = 'Here is an example email:\n\n{"subject":"Meeting Request - X","body":"Hi [Name],\\n\\nTalk soon.\\n\\nBest,\\n[Sender]"}\n\nHope this helps!';
  const r = extractEmail(input);
  assert.equal(r.before, "Here is an example email:");
  assert.equal(r.email.subject, "Meeting Request - X");
  assert.equal(r.email.body, "Hi [Name],\n\nTalk soon.\n\nBest,\n[Sender]");
  assert.equal(r.after, "Hope this helps!");
});

test("extracts bare JSON with no prose", () => {
  const r = extractEmail('{"subject":"Hi","body":"Body text"}');
  assert.equal(r.before, "");
  assert.equal(r.after, "");
  assert.equal(r.email.body, "Body text");
});

test("returns null when there is no JSON", () => {
  assert.equal(extractEmail("just prose, no email"), null);
});

test("returns null for JSON without subject/body", () => {
  assert.equal(extractEmail('{"foo":1}'), null);
});

test("handles escaped quotes and braces inside strings", () => {
  const r = extractEmail('{"subject":"A \\"quoted\\" thing","body":"brace } inside"}');
  assert.equal(r.email.subject, 'A "quoted" thing');
  assert.equal(r.email.body, "brace } inside");
});

test("segmentPlaceholders splits bracket tokens", () => {
  const segs = segmentPlaceholders("Hi [Name], about [Project X].");
  assert.deepEqual(segs, [
    { text: "Hi ", placeholder: false },
    { text: "[Name]", placeholder: true },
    { text: ", about ", placeholder: false },
    { text: "[Project X]", placeholder: true },
    { text: ".", placeholder: false },
  ]);
});

test("segmentPlaceholders handles no placeholders", () => {
  assert.deepEqual(segmentPlaceholders("plain"), [{ text: "plain", placeholder: false }]);
});
