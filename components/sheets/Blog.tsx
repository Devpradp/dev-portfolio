import SheetShell from "./SheetShell";
import { blog } from "@/content/sheets";

export default function Blog() {
  return (
    <SheetShell id="blog">
      <p className="big">{blog.lead}</p>
      <div className="post" data-box data-dash>
        <div data-box data-dash />
        <div className="pic" data-box data-dash data-x />
        <u data-line />
        <u data-line />
        <u data-line />
        <u data-line />
        <div className="nt">{blog.note}</div>
      </div>
    </SheetShell>
  );
}
