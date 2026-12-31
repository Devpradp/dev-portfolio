import About from "@/components/sheets/About";
import Experience from "@/components/sheets/Experience";
import Projects from "@/components/sheets/Projects";
import Blog from "@/components/sheets/Blog";
import { links, profile } from "@/content/profile";

export default function Home() {
  return (
    <main>
      <header className="masthead">
        <h1>{profile.name}</h1>
        <p>{profile.tagline}</p>
      </header>
      <nav className="links">
        {links.map((l) => (
          <a key={l.id} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
      <About />
      <Experience />
      <Projects />
      <Blog />
    </main>
  );
}
