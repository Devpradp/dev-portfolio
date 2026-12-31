"use client";

import type { ReactNode } from "react";
import Ink from "@/components/Ink";
import { sheets, sheetNumber, titleBlock, type SheetId } from "@/content/sheets";
import { profile } from "@/content/profile";

/** The blueprint paper around a sheet's content: frame, title and title block. */
export default function SheetShell({ id, children }: { id: SheetId; children: ReactNode }) {
  const index = sheets.findIndex((s) => s.id === id);
  const sheet = sheets[index];

  return (
    <section id={id} className="sheet" aria-labelledby={`${id}-title`} tabIndex={-1}>
      <div className="frame">
        <div className="body">
          <h2 id={`${id}-title`}>{sheet.title}</h2>
          {children}
          <Ink active />
        </div>
        <div className="block">
          <span>
            {titleBlock.drawnBy}
            <b>{profile.name}</b>
          </span>
          <span>
            {titleBlock.sheet}
            <b>{sheetNumber(index)}</b>
          </span>
          <span>
            {titleBlock.status}
            <b>{sheet.status}</b>
          </span>
          <span>
            {titleBlock.scale}
            <b>{titleBlock.scaleValue}</b>
          </span>
        </div>
      </div>
    </section>
  );
}
