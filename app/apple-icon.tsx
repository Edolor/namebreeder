import { markImage } from "@/components/brand-mark-png";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS ignores SVG icons and rounds the corners itself, so this one is a full square.
export default function AppleIcon() {
  return markImage(180, false);
}
