export const sheets = [
  { id: "about", title: "About me", status: "Built" },
  { id: "experience", title: "Experience", status: "Ongoing" },
  { id: "projects", title: "Projects", status: "Built" },
  { id: "blog", title: "Blog", status: "In progress" },
] as const;

export type SheetId = (typeof sheets)[number]["id"];

export const titleBlock = { drawnBy: "Drawn by", sheet: "Sheet", status: "Status", scale: "Scale", scaleValue: "Not to scale" };

export const sheetNumber = (i: number) => `${i + 1} of ${sheets.length}`;

export const blog = {
  lead: "Still on the drafting table. No posts yet.",
  note: "first post goes here",
};
