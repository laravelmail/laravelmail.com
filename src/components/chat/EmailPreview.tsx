import { useState } from "preact/hooks";
import { segmentPlaceholders } from "./email-extract.js";

interface Props {
  subject: string;
  body: string;
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-800 transition-colors"
    >
      {copied ? (
        <svg className="w-3 h-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
      ) : (
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
      )}
      {copied ? "Copied" : label}
    </button>
  );
}

function PlaceholderText({ text }: { text: string }) {
  return (
    <>
      {segmentPlaceholders(text).map((seg, i) =>
        seg.placeholder ? (
          <mark key={i} className="px-1 py-0.5 rounded bg-purple-100 text-purple-700 font-medium not-italic">{seg.text}</mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
}

export default function EmailPreview({ subject, body }: Props) {
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className="my-1 rounded-xl border border-gray-200 bg-white text-gray-900 shadow-sm overflow-hidden not-prose">
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-gray-50 border-b border-gray-200">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Email preview</span>
        <div className="flex items-center gap-1.5">
          <CopyButton text={subject} label="Copy subject" />
          <CopyButton text={body} label="Copy body" />
        </div>
      </div>
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="text-[11px] font-medium uppercase tracking-wide text-gray-400 mb-0.5">Subject</div>
        <div className="text-sm font-semibold text-gray-900"><PlaceholderText text={subject} /></div>
      </div>
      <div className="px-4 py-3 space-y-3">
        {paragraphs.map((p, i) => (
          <p key={i} className="text-sm leading-relaxed text-gray-800 whitespace-pre-wrap"><PlaceholderText text={p} /></p>
        ))}
      </div>
    </div>
  );
}
