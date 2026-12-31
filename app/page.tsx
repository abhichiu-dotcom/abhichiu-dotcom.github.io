import { MotionRoot } from "@/components/MotionRoot";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { About } from "@/components/About";
import { Stack } from "@/components/Stack";
import { Experience } from "@/components/Experience";
import { Contact } from "@/components/Contact";
import { ProjectSheet } from "@/components/ProjectSheet";
import { site } from "@/content/site";

export default function Page() {
  return (
    <MotionRoot>
      <a href="#projects" className="btn btn-solid fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">Skip to projects</a>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <About />
        <Stack />
        {site.sections.experience && <Experience />}
        <Contact />
      </main>
      <ProjectSheet />
    </MotionRoot>
  );
}
