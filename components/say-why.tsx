"use client";

import { useState } from "react";

type Props = { onSend: (text: string) => Promise<string | null>; placeholder?: string; buttonLabel?: string };

/** A one-line box that sends the person's own words and shows what came of them. */
export function SayWhy({ onSend, placeholder = "What works or doesn't?", buttonLabel = "Send" }: Props) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [reply, setReply] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setReply(await onSend(text.trim()));
    setSending(false);
    setText("");
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={300}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-w-0 flex-1 rounded-lg bg-secondary px-3 py-2 text-sm outline-none ring-primary placeholder:text-muted-foreground focus:ring-2"
        />
        <button type="submit" disabled={sending} className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60">
          {sending ? "Saving" : buttonLabel}
        </button>
      </div>
      {reply && <p className="text-sm text-accent-foreground">{reply}</p>}
    </form>
  );
}
