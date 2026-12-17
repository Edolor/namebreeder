"use client";

import { useDraggable, useDroppable } from "@dnd-kit/react";
import type { NameRow } from "@/lib/types";

type Props = {
  name: NameRow;
  parents: string | null;
  pairingWith: string | null;
  isPairingSource: boolean;
  onStatus: (status: NameRow["status"]) => void;
  onBreedWith: () => void;
  onCrown?: () => void;
  children?: React.ReactNode;
};

const wordButton = "font-semibold underline-offset-4 hover:underline disabled:opacity-40";

export function NameCard({ name, parents, pairingWith, isPairingSource, onStatus, onBreedWith, onCrown, children }: Props) {
  const drag = useDraggable({ id: name.id });
  const drop = useDroppable({ id: `${name.id}:drop` });
  const starred = name.status === "starred" || name.status === "crowned";
  const highlighted = starred || drop.isDropTarget || isPairingSource;

  return (
    <article
      ref={(element) => {
        drag.ref(element);
        drop.ref(element);
      }}
      className={`flex cursor-grab flex-col gap-3 rounded border border-foreground p-5 transition-colors duration-200 animate-in fade-in zoom-in-95 ${
        highlighted ? "bg-primary" : "bg-card"
      } ${drag.isDragging ? "opacity-50" : ""}`}
    >
      <h3 className="name-type break-words text-[2rem] md:text-[2.75rem]">{name.name}</h3>
      <p className="text-base">{name.story}</p>
      {parents && <p className={`text-sm ${highlighted ? "" : "text-muted-foreground"}`}>{parents}</p>}
      <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-2 text-sm">
        <button className={wordButton} onClick={() => onStatus(starred ? "new" : "starred")}>
          {starred ? "Unstar" : "Star"}
        </button>
        <button className={wordButton} onClick={() => onStatus("killed")}>
          Kill
        </button>
        {name.status === "starred" && onCrown && (
          <button className={wordButton} onClick={onCrown}>
            Crown
          </button>
        )}
        <button className={wordButton} onClick={onBreedWith}>
          {isPairingSource ? "Cancel" : pairingWith ? `Breed with ${pairingWith}` : "Breed with"}
        </button>
      </div>
      {children}
    </article>
  );
}
