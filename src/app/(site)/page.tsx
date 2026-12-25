import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { Research } from "@/components/research";
import { Skills } from "@/components/skills";

export const revalidate = 86400;

export default function Home() {
  return (
    <>
      <Hero />
      <Projects />
      <Skills />
      <Research />
    </>
  );
}
