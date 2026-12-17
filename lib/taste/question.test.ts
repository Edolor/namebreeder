import { describe, expect, it } from "vitest";
import type { NameRow, Status, Trait } from "@/lib/types";
import { findConflict } from "./question";

let nextId = 0;
const row = (status: Status, traits: Trait[]): NameRow => ({
  id: `n${nextId++}`, project_id: "p", name: `Name${nextId}`, story: "", slot: "meaning", traits, status,
  parent_a: null, parent_b: null, origin: null, decided_at: null, created_at: "",
});

describe("findConflict", () => {
  it("asks when a killed name shares a feel with two kept ones", () => {
    const killed = row("killed", ["feel:calm", "domain:nature"]);
    const names = [row("starred", ["feel:calm", "domain:nature"]), row("starred", ["feel:calm", "domain:nature"]), killed];
    expect(findConflict({ names, changedId: killed.id, decisionsSinceQuestion: 4 })).toBe("feel:calm");
  });
  it("waits until enough decisions have passed since the last question", () => {
    const killed = row("killed", ["feel:calm"]);
    const names = [row("starred", ["feel:calm"]), row("starred", ["feel:calm"]), killed];
    expect(findConflict({ names, changedId: killed.id, decisionsSinceQuestion: 3 })).toBeNull();
  });
  it("stays quiet when the killed name shares nothing", () => {
    const killed = row("killed", ["feel:sharp"]);
    const names = [row("starred", ["feel:calm"]), row("starred", ["feel:calm"]), killed];
    expect(findConflict({ names, changedId: killed.id, decisionsSinceQuestion: 6 })).toBeNull();
  });
  it("asks when a starred name shares a trait with two killed ones", () => {
    const starred = row("starred", ["domain:food"]);
    const names = [row("killed", ["domain:food"]), row("killed", ["domain:food"]), starred];
    expect(findConflict({ names, changedId: starred.id, decisionsSinceQuestion: 5 })).toBe("domain:food");
  });
});
