"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Ink from "@/components/Ink";
import { useBench } from "@/components/bench-context";
import { ui } from "@/content/bench";
import { profile } from "@/content/profile";
import { sheets, sheetNumber, titleBlock, type SheetId } from "@/content/sheets";

/** The blueprint paper around a sheet's content: frame, title and title block. */
export default function SheetShell({ id, children }: { id: SheetId; children: ReactNode }) {
  const { flat, shown, close, step } = useBench();
  const open = shown === id;
  const ref = useRef<HTMLElement>(null);
  const index = sheets.findIndex((s) => s.id === id);
  const sheet = sheets[index];

  useEffect(() => {
    if (open && ref.current) ref.current.scrollTop = 0;
  }, [open]);

  return (
    <section
      ref={ref}
      id={id}
      className={open ? "sheet on" : "sheet"}
      role={open ? "dialog" : undefined}
      aria-modal={open || undefined}
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
    >
      <div className="frame">
        <div className="top">
          <button type="button" onClick={close}>
            {ui.back}
          </button>
          <div>
            <button type="button" onClick={() => step(id, -1)}>
              {ui.previous}
            </button>
            <button type="button" onClick={() => step(id, 1)}>
              {ui.next}
            </button>
          </div>
        </div>
        <div className="body">
          <h2 id={`${id}-title`}>{sheet.title}</h2>
          {children}
          <Ink active={flat || open} />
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
