import { ImageResponse } from "next/og";

/** The app mark as a PNG at any square size, drawn as vectors so every size is sharp. */
export function markImage(px: number, rounded: boolean) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: rounded ? "transparent" : "#17171a" }}>
        <svg width={px} height={px} viewBox="0 0 32 32">
          {rounded && <rect width="32" height="32" rx="8" fill="#17171a" />}
          <circle cx="10" cy="9.5" r="3.4" fill="#ffffff" />
          <circle cx="22" cy="9.5" r="3.4" fill="#ffffff" />
          <path d="M10 12.5 C10 17.5, 16 16.5, 16 20.5 M22 12.5 C22 17.5, 16 16.5, 16 20.5" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="16" cy="23" r="3.6" fill="#6fd3a0" />
        </svg>
      </div>
    ),
    { width: px, height: px },
  );
}
