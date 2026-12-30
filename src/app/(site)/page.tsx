import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { Research } from "@/components/research";
import { Skills } from "@/components/skills";
import type { Metadata } from "next";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/feed.xml" },
  },
};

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
