/** Builds every object, in the order the concept did. */
import type { Kit } from "./kit";
import { buildBlueprints } from "./objects/blueprints";
import { buildCrate } from "./objects/crate";
import { buildGlobe } from "./objects/globe";
import { buildLamp } from "./objects/lamp";
import { buildLitter, buildProps } from "./objects/props";
import { buildRoom } from "./objects/room";
import { buildTools } from "./objects/tools";
import { buildTurntable } from "./objects/turntable";
import type { SheetId } from "@/content/sheets";

export interface Actions {
  open: (id: SheetId | "travel") => void;
  lamp: () => void;
  record: () => void;
  mug: () => void;
  duck: () => void;
}

export function buildWorld(kit: Kit, actions: Actions) {
  // Order matters: textures draw from one seeded random sequence.
  const room = buildRoom(kit);
  const lamp = buildLamp(kit, actions.lamp);
  const sheets = buildBlueprints(kit, actions.open);
  const { tools, pull } = buildTools(kit, room.shelf);
  const deck = buildTurntable(kit, actions.record);
  const props = buildProps(kit, { projects: () => actions.open("projects"), mug: actions.mug, duck: actions.duck });
  const globe = buildGlobe(kit, () => actions.open("travel"));
  tools.push(buildCrate(kit));
  const litter = buildLitter(kit);
  const steam = litter.steam(props.mug);

  return { room, lamp, sheets, tools, pull, deck, props, globe, litter, steam };
}

export type World = ReturnType<typeof buildWorld>;
