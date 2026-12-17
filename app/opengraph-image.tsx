import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = SITE.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#17171a";
const MUTED = "#6b6b76";
const GREEN_BG = "#e6f3ec";
const GREEN = "#22603f";

// Without a browser user agent, Google Fonts serves TrueType, which the image renderer can read.
async function interTight(weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=Inter+Tight:wght@${weight}`).then((r) => r.text());
    const url = css.match(/src: url\((.+?)\)/)?.[1];
    return url ? await fetch(url).then((r) => r.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

function Card({ kind, name, story, chip, kept }: { kind: string; name: string; story: string; chip?: string; kept?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: 250, padding: "18px 20px", background: "#ffffff", borderRadius: 18, boxShadow: kept ? "0 18px 40px rgba(23,23,26,0.16)" : "0 4px 14px rgba(23,23,26,0.07)", border: kept ? `2px solid ${INK}` : "2px solid transparent" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 500, color: MUTED }}>
        <span>{kind}</span>
        {kept && <span style={{ color: INK }}>★</span>}
      </div>
      <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: INK, letterSpacing: -1, marginTop: 4 }}>{name}</div>
      <div style={{ display: "flex", fontSize: 17, fontWeight: 500, color: MUTED, marginTop: 4 }}>{story}</div>
      {chip && <div style={{ display: "flex", alignSelf: "flex-start", marginTop: 12, padding: "5px 10px", borderRadius: 8, background: GREEN_BG, color: GREEN, fontSize: 15, fontWeight: 700 }}>{chip}</div>}
    </div>
  );
}

export default async function OpengraphImage() {
  const [bold, medium] = await Promise.all([interTight(700), interTight(500)]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f7f7f8", backgroundImage: "radial-gradient(#d4d4d8 1.5px, transparent 1.5px)", backgroundSize: "26px 26px", padding: 64, fontFamily: bold ? "Inter Tight" : undefined }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="44" height="44" viewBox="0 0 32 32">
              <rect width="32" height="32" rx="8" fill={INK} />
              <circle cx="10" cy="9.5" r="3.4" fill="#ffffff" />
              <circle cx="22" cy="9.5" r="3.4" fill="#ffffff" />
              <path d="M10 12.5 C10 17.5, 16 16.5, 16 20.5 M22 12.5 C22 17.5, 16 16.5, 16 20.5" stroke="#ffffff" strokeWidth="2" fill="none" />
              <circle cx="16" cy="23" r="3.6" fill="#6fd3a0" />
            </svg>
            <span style={{ fontSize: 32, fontWeight: 700, color: INK }}>{SITE.name}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 700, color: INK, lineHeight: 1.02, letterSpacing: -3 }}>Breed names like ideas, not lists.</div>
            <div style={{ display: "flex", fontSize: 28, fontWeight: 500, color: MUTED, marginTop: 22, lineHeight: 1.35 }}>Every name comes with a free domain and its real history.</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, gap: 22 }}>
          <div style={{ display: "flex", gap: 14 }}>
            <Card kind="Starting name" name="Ember" story="The glow after the flame." />
          </div>
          <div style={{ display: "flex", gap: 14 }}>
            <Card kind="Starting name" name="Harbor" story="A safe place to arrive." />
          </div>
          <div style={{ display: "flex", fontSize: 16, fontWeight: 700, color: MUTED }}>Round 1 · Ember × Harbor</div>
          <Card kind="Close in meaning" name="Ashore" story="Holds both ash and shore." chip="ashore.app" kept />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        ...(bold ? [{ name: "Inter Tight", data: bold, weight: 700 as const, style: "normal" as const }] : []),
        ...(medium ? [{ name: "Inter Tight", data: medium, weight: 500 as const, style: "normal" as const }] : []),
      ],
    },
  );
}
