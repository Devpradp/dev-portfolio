import SheetShell from "./SheetShell";
import { BarChart, Flow, Item } from "./parts";
import { projects } from "@/content/projects";

export default function Projects() {
  return (
    <SheetShell id="projects">
      {projects.map((p) => (
        <Item
          key={p.name}
          title={p.name}
          subtitle={p.summary}
          meta={p.badge}
          figure={<Flow steps={p.flow} />}
          bullets={p.bullets}
          circle={p.circle}
          links={p.links}
          side={p.bars && <BarChart {...p.bars} />}
        />
      ))}
    </SheetShell>
  );
}
