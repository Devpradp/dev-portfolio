import SheetShell from "./SheetShell";
import { BarChart, Flow, Item } from "./parts";
import { jobs, type Memory } from "@/content/experience";

function MemoryDiagram({ code, variablesTitle, variables, memoryTitle, cells, note }: Memory) {
  return (
    <div className="mem">
      <pre data-box>{code}</pre>
      <div>
        <h4>{variablesTitle}</h4>
        {variables.map((v) => (
          <div className="var" key={v}>
            {v}
            <i data-box data-ar="heap" />
          </div>
        ))}
      </div>
      <div>
        <h4>{memoryTitle}</h4>
        <div className="heap" id="heap">
          {cells.map((c) => (
            <i key={c} data-box>
              {c}
            </i>
          ))}
        </div>
        <div className="nt">{note}</div>
      </div>
    </div>
  );
}

export default function Experience() {
  return (
    <SheetShell id="experience">
      {jobs.map((job) => (
        <Item
          key={job.company}
          title={job.company}
          subtitle={job.role}
          meta={`${job.dates}, ${job.location}`}
          figure={job.memory ? <MemoryDiagram {...job.memory} /> : job.flow && <Flow steps={job.flow} />}
          bullets={job.bullets}
          circle={job.circle}
          side={job.bars && <BarChart {...job.bars} />}
        />
      ))}
    </SheetShell>
  );
}
