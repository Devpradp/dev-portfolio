import type { Bars, FlowStep } from "./diagrams";

export interface Memory {
  code: string;
  variablesTitle: string;
  variables: string[];
  memoryTitle: string;
  cells: string[];
  note: string;
}

export interface Job {
  company: string;
  role: string;
  dates: string;
  location: string;
  bullets: string[];
  /** Phrases from the bullets that get a hand-drawn circle. */
  circle: string[];
  flow?: FlowStep[];
  memory?: Memory;
  bars?: Bars;
}

export const jobs: Job[] = [
  {
    company: "OneAuris",
    role: "Software Engineer",
    dates: "May 2026 – Present",
    location: "New York, NY",
    bullets: [
      "Shipped a production document-review platform used by 5+ law firms for active litigation, by building a full-stack OCR/AI pipeline (Next.js, Aurora, AWS Bedrock) under HIPAA/SOC 2 constraints.",
      "Eliminated OOM crashes on large-document ingestion, cutting peak worker memory by 90% on 1,000+ page files, by adding page-level checkpointing and resumable OCR extraction.",
      "Closed a PHI data-leak in document deletion, fixing orphaned OCR text in cloud storage, by shipping a same-day patch with full regression coverage across 1,400+ tests.",
    ],
    circle: ["5+ law firms"],
    flow: [
      { icon: "doc", title: "Case files", text: "1,000+ pages at a time" },
      { icon: "scan", title: "OCR", text: "Reads one page at a time", note: "saves its place after every page, so a crash can resume" },
      { icon: "chip", title: "AI pipeline", text: "AWS Bedrock" },
      { icon: "win", title: "Review app", text: "Next.js and Aurora" },
    ],
    bars: {
      title: "Peak worker memory on large files",
      bars: [
        { width: 100, label: "Before" },
        { width: 10, label: "After: 90% less" },
      ],
    },
  },
  {
    company: "University at Buffalo",
    role: "Software Engineer Intern",
    dates: "Jan 2026 – Present",
    location: "Buffalo, NY",
    bullets: [
      "Maintaining and scaling an academic TraceTool used in CSE 115/116, supporting 500+ students annually and 5,000+ submissions per semester.",
      "Contributing to system design for multi-institution deployment, improving concurrency and scalability to reliably handle 5,000+ submissions per semester under peak load.",
      "Working with course staff to ensure correct and consistent memory modeling and tracing behavior, improving reliability and clarity of the tool as student usage continues to grow.",
    ],
    circle: ["500+ students"],
    memory: {
      code: "a = [1, 2]\nb = a\nb.append(3)",
      variablesTitle: "Variables",
      variables: ["a", "b"],
      memoryTitle: "Memory",
      cells: ["1", "2", "3"],
      note: "one list, two names",
    },
  },
  {
    company: "Kapsch TrafficCom",
    role: "Software Engineer Intern",
    dates: "May 2025 – Aug 2025",
    location: "Duluth, GA",
    bullets: [
      "Engineered 40+ automated end-to-end tests within a two-week Agile release cycle for the DYNAC traffic management platform using Ranorex and Selenium, reducing manual regression testing by 6 hours per release.",
      "Built CI/CD pipelines in GitLab CI triggering automated test suites on every commit, reducing manual QA effort from 4h → 30m and surfacing 12 defects before staging.",
      "Identified and documented 15+ defects through automated UI and integration tests, improving release stability for a platform deployed across multiple municipal traffic operations centers.",
    ],
    circle: ["40+ automated"],
    flow: [
      { icon: "commit", title: "Commit", text: "Every push" },
      { icon: "pkg", title: "GitLab CI/CD", text: "Builds and runs the suites" },
      { icon: "check", title: "UI tests", text: "Ranorex and Selenium", note: "12 defects stopped here" },
      { icon: "win", title: "Staging", text: "DYNAC traffic platform" },
    ],
    bars: {
      title: "Manual QA time",
      bars: [
        { width: 100, label: "Before: 4 hours" },
        { width: 12.5, label: "After: 30 minutes" },
      ],
    },
  },
];
