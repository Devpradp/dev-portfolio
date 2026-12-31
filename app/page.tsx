import Workbench from "@/components/Workbench";
import About from "@/components/sheets/About";
import Experience from "@/components/sheets/Experience";
import Projects from "@/components/sheets/Projects";
import Blog from "@/components/sheets/Blog";

export default function Home() {
  return (
    <Workbench>
      <About />
      <Experience />
      <Projects />
      <Blog />
    </Workbench>
  );
}
