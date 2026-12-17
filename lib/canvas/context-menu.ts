import type { Status } from "@/lib/types";

export type MenuAction = "open" | "mix" | "keep" | "unkeep" | "pass" | "restore" | "crown" | "fit" | "zoomIn" | "zoomOut" | "tidy";
export type MenuItem = { id: MenuAction; label: string };

const LABELS: Record<MenuAction, string> = {
  open: "Open details",
  mix: "Mix with another name",
  keep: "Keep",
  unkeep: "Undo keep",
  pass: "Not for me",
  restore: "Bring back",
  crown: "Crown as the winner",
  fit: "Fit everything in view",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  tidy: "Tidy up",
};

/** What a right click offers: the view tools on empty canvas, or what makes sense for a name in its current state. */
export function menuItems(status: Status | null, { canTidy }: { canTidy: boolean }): MenuItem[] {
  const byStatus: Record<Status, MenuAction[]> = {
    new: ["open", "mix", "keep", "pass"],
    starred: ["open", "mix", "crown", "unkeep", "pass"],
    killed: ["open", "mix", "keep", "restore"],
    crowned: ["open", "mix"],
  };
  const actions: MenuAction[] = status ? byStatus[status] : ["fit", "zoomIn", "zoomOut", ...(canTidy ? (["tidy"] as const) : [])];
  return actions.map((id) => ({ id, label: LABELS[id] }));
}
