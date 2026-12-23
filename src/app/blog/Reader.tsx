import { ArticleBody } from "./ArticleBody";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Cover } from "../../sections/Blog";
import c from "../public.module.css";

export function Reader({title,image,paragraphs,category}:{title:string;image?:string|null;paragraphs:string[];category:string}){
  return <main className={c.reader}>
    <Link href="/blog"><ArrowLeft size={18}/> All articles</Link>
    <small>{category}</small>
    <h1>{title}</h1>
    <Cover src={image} fallback="/images/journal-bloom.webp"/>
    <ArticleBody body={paragraphs.join("\n\n")}/>
    <Link href="/contact">Discuss a project <ArrowUpRight size={18}/></Link>
  </main>
}
