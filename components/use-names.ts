"use client";

import { useState } from "react";
import type { NameRow, Status, Trait } from "@/lib/types";

async function send<T>(url: string, method: string, body: unknown): Promise<{ ok: true; data: T } | { ok: false; message: string }> {
  try {
    const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok) return { ok: false, message: data.error ?? "Something went wrong. Try again." };
    return { ok: true, data };
  } catch {
    return { ok: false, message: "Could not reach the server. Check your connection." };
  }
}

/** Board state: names change at once on screen and go back if saving fails. */
export function useNames(projectId: string, initial: NameRow[]) {
  const [names, setNames] = useState(initial);
  const [hatching, setHatching] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [originState, setOriginState] = useState<Record<string, { loading: boolean; message: string | null }>>({});

  async function loadOrigin(id: string) {
    setOriginState((current) => ({ ...current, [id]: { loading: true, message: null } }));
    const result = await send<{ origin: NameRow["origin"] }>("/api/origin", "POST", { nameId: id });
    setOriginState((current) => ({ ...current, [id]: { loading: false, message: result.ok ? null : result.message } }));
    if (result.ok) setNames((current) => current.map((name) => (name.id === id ? { ...name, origin: result.data.origin } : name)));
  }

  async function setStatus(id: string, status: Status) {
    const before = names;
    setNames((current) => current.map((name) => (name.id === id ? { ...name, status } : name)));
    setMessage(null);
    const result = await send<{ name: NameRow; conflict: Trait | null }>(`/api/names/${id}`, "PATCH", { status });
    if (!result.ok) {
      setNames(before);
      setMessage(result.message);
      return null;
    }
    setNames((current) => current.map((name) => (name.id === id ? result.data.name : name)));
    if (status === "starred" && !result.data.name.origin) loadOrigin(id);
    return result.data;
  }

  async function breedPair(parentA: string, parentB: string) {
    if (hatching || parentA === parentB) return;
    setHatching(true);
    setMessage(null);
    const result = await send<{ names: NameRow[] }>("/api/breed", "POST", { projectId, parentA, parentB });
    setHatching(false);
    if (!result.ok) return setMessage(result.message);
    setNames((current) => [...result.data.names, ...current]);
  }

  const [crownReason, setCrownReason] = useState<string | null>(null);

  async function crown(id: string) {
    setMessage(null);
    const result = await send<{ reason: string }>("/api/crown", "POST", { nameId: id });
    if (!result.ok) return setMessage(result.message);
    setNames((current) =>
      current.map((name) =>
        name.id === id ? { ...name, status: "crowned" } : name.status === "crowned" ? { ...name, status: "starred" } : name,
      ),
    );
    setCrownReason(result.data.reason);
  }

  return { loadOrigin, crown, crownReason, names, setNames, hatching, message, setMessage, setStatus, breedPair, originState };
}

export { send };
