import type { Bars, FlowStep, Link } from "./diagrams";

export interface Project {
  name: string;
  summary: string;
  badge: string;
  bullets: string[];
  circle: string[];
  links: Link[];
  flow: FlowStep[];
  bars?: Bars;
}

export const projects: Project[] = [
  {
    name: "EDEN",
    summary: "AI security monitoring for live camera feeds",
    badge: "AI · Security",
    bullets: [
      "Watches 25+ feeds for fighting, theft and vandalism.",
      "Cut response time from 30 minutes to 10 with Twilio dispatch.",
      "TypeScript, Next.js, YOLO, OpenCV, PyTorch, OpenAI, Mapbox, Twilio.",
    ],
    circle: ["25+ feeds"],
    links: [
      { label: "GitHub", href: "https://github.com/OmSethi/EDEN" },
      { label: "Live Demo", href: "https://www.youtube.com/watch?v=FsOWvanoGHg" },
    ],
    flow: [
      { icon: "cam", title: "Camera feeds", text: "25+ live feeds" },
      { icon: "track", title: "Detection agent", text: "YOLOv8 finds and tracks people" },
      { icon: "tag", title: "Classification agent", text: "Fight, theft or vandalism?", note: "a second look cuts false alarms" },
      { icon: "doc", title: "Analysis agent", text: "Timestamps, confidence, summary" },
      { icon: "phone", title: "Alert", text: "Twilio calls security, the map pin flashes red" },
    ],
    bars: {
      title: "Detection accuracy",
      bars: [
        { width: 75, label: "Before: 75%" },
        { width: 92, label: "After: 92%" },
      ],
    },
  },
  {
    name: "LovaSlide",
    summary: "Turns documents into data-driven presentations",
    badge: "HackHarvard 2025",
    bullets: [
      "Generates decks 90% faster than Gamma AI.",
      "Checks claims against live sources with a RAG pipeline before rendering.",
      "Edit slides by typing or by talking.",
      "Python, Next.js, FastAPI, OpenAI API, SerpAPI.",
    ],
    circle: ["90% faster"],
    links: [
      { label: "GitHub", href: "https://github.com/diggygeorge/lovaslide" },
      {
        label: "Live Demo",
        href: "https://www.linkedin.com/posts/devpradeep-swe_hackharvard-harvard-hackathon-activity-7381682345419931648-jbc1?utm_source=social_share_send&utm_medium=member_desktop_web&rcm=ACoAAD1u0P0BGb6G3or9KsxAN5R9nvFNA59aJRU",
      },
    ],
    flow: [
      { icon: "doc", title: "Your files", text: "Word, PDF, text or Markdown" },
      { icon: "chip", title: "Analyzer", text: "OpenAI drafts the slides" },
      { icon: "lens", title: "Fact check", text: "Searches each claim with SerpAPI", note: "claims come back with sources" },
      { icon: "slides", title: "Renderer", text: "Nine themes, live preview" },
      { icon: "pkg", title: "Export", text: "PowerPoint, Google Slides or PDF" },
    ],
  },
];
