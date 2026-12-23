"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Cover } from "../../sections/Blog";
import { Work } from "../Work";
import c from "../public.module.css";

import { usePublicShowcases } from "@/logaxp/hooks/useShowcase";
import type { ShowcaseProjectListItem } from "@/logaxp/lib/showcase/showcase.types";

function getListCategories(project: ShowcaseProjectListItem) {
  return (project.categories ?? [])
    .map((c) => ({
      title: c.category?.title === "LifeStle" ? "Lifestyle" : c.category?.title ?? "",
      slug: c.category?.slug ?? "",
    }))
    .filter((c) => c.title || c.slug);
}

export default function ShowcasesPage() {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const publicQ = usePublicShowcases({
    page: 1,
    pageSize: 100,
  });

  const projects = React.useMemo(() => publicQ.data?.items ?? [], [publicQ.data]);

  const categories = React.useMemo(() => {
    const map = new Map<string, string>();

    for (const project of projects) {
      for (const cat of getListCategories(project)) {
        const slug = cat.slug || cat.title.toLowerCase().replace(/\s+/g, "-");
        const title = cat.title || slug;
        if (!map.has(slug)) map.set(slug, title);
      }
    }

    return [{ slug: "all", title: "All" }, ...Array.from(map.entries()).map(([slug, title]) => ({ slug, title }))];
  }, [projects]);

  const filtered = React.useMemo(() => {
    if (selectedCategory === "all") return projects;

    return projects.filter((project) =>
      getListCategories(project).some((cat) => (cat.slug || cat.title.toLowerCase().replace(/\s+/g, "-")) === selectedCategory)
    );
  }, [projects, selectedCategory]);

  return <main>
    <section className={c.lead}>
      <small>Project stories</small>
      <h1>Behind the <em>work.</em></h1>
      <p>Explore our products and the everyday problems they solve.</p>
    </section>
    {projects.length ? <section className={c.container}>
      <div className={c.filters} role="group" aria-label="Filter projects">
        {categories.map(cat=><button key={cat.slug} aria-pressed={selectedCategory===cat.slug}
          onClick={()=>setSelectedCategory(cat.slug)}>{cat.title}</button>)}
      </div>
      <div className={c.grid}>{filtered.map((project,i)=>
        <Link className={c.card} key={project.id} href={(getListCategories(project).some(cat=>cat.slug==="articles")?"/blog/":"/showcases/")+project.slug}>
          <div className={c.cover}><Cover src={project.slug==="gatherplux"?"/images/gatherplux-music.jpg":project.heroUrl} fallback={["/images/journal-bloom.webp","/images/journal-portal.webp","/images/journal-ribbon.webp"][i%3]}/></div>
          <h3>{project.slug==="gatherplux"?"GatherPlux":project.title}<ArrowUpRight size={20}/></h3>
          {project.shortDescription && <p className="line-clamp-3">{project.shortDescription}</p>}
        </Link>
      )}</div>
      {!filtered.length && <button onClick={()=>setSelectedCategory("all")}>Show all projects</button>}
    </section> : <Work/>}
  </main>;
}
