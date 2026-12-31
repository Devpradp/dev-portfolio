export const profile = {
  name: "Dev Pradeep",
  tagline: "Software engineer, CS at UB 2027",
  intro: "Software Engineer at OneAuris. Building AI-powered systems and full-stack products. 2× SWE intern.",
  photoNote: "the engineer, class of 2027",
  photo: { src: "/bench/profile.jpg", alt: "Dev Pradeep", caption: "Dev" },
  pageTitle: "Dev Pradeep — Software Engineer",
  description: "Portfolio of Dev Pradeep, Software Engineer. Building AI-powered systems and full-stack products.",
};

export const skills = {
  title: "Toolbox",
  groups: [
    { label: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "Swift", "C", "SQL"] },
    { label: "Frameworks", items: ["React", "Next.js", "FastAPI", "Flask", "Express", "Expo", "YOLO"] },
    {
      label: "Cloud & Tools",
      items: ["AWS", "AWS Bedrock", "Aurora", "GCP", "Docker", "GitLab CI", "Firebase", "MySQL", "Claude Code", "Cursor", "Codex"],
    },
  ],
};

/** The tools on the shelf, left to right, then the crate of records. */
export const links = [
  { id: "github", label: "GitHub", href: "https://github.com/devpradp" },
  { id: "linkedin", label: "LinkedIn", href: "https://linkedin.com/in/devpradeep-swe" },
  { id: "twitter", label: "Twitter", href: "https://x.com/devpr2005" },
  { id: "resume", label: "Resume", href: "/resume.pdf" },
  { id: "email", label: "Email", href: "mailto:dev.pradeep@outlook.com" },
  { id: "spotify", label: "Spotify", href: "https://open.spotify.com/user/devpr2005" },
] as const;

export type LinkId = (typeof links)[number]["id"];

/** The record on the player. */
export const song = {
  id: "10RJKj63vLhQe10ZZWsbaf",
  title: "Margiela Split Toes",
  artists: "Westside Gunn, Mach-Hommy",
  src: "/audio/margiela-split-toes.mp3",
};
