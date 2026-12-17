import { Loader2 } from "lucide-react";
import { Mark } from "./logo";

/** Shown the moment a page starts loading, so a click always gets an answer. */
export function PageLoader({ label }: { label: string }) {
  return (
    <main className="canvas-dots grid min-h-svh place-items-center" style={{ backgroundSize: "22px 22px" }} aria-busy>
      <div role="status" className="flex items-center gap-3 rounded-2xl bg-card px-5 py-4 shadow-float">
        <Mark className="size-6" />
        <span className="text-sm font-medium">{label}</span>
        <Loader2 className="size-4 animate-spin text-muted-foreground" aria-hidden />
      </div>
    </main>
  );
}
