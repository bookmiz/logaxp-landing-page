"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { notes, selectStories, type Post } from "../lib/articles/notes";
import c from "../app/public.module.css";

export function Cover({src,fallback}:{src?:string|null;fallback:string}){
  const valid = src && /^((\/images\/)|https:\/\/)/i.test(src);
  return <Image src={valid?src:fallback} alt="" width={900} height={560}
    unoptimized={!!valid && src.startsWith("https:")}
    onError={e=>{const img=e.currentTarget;if(!img.src.endsWith(fallback)){img.srcset="";img.src=fallback;}}}/>;
}

export default function Blog({archive=false}:{archive?:boolean}){
  const {data=[]}=useQuery<Post[]>({
    queryKey:["public-articles"],
    queryFn:async()=>{const res=await fetch("/api/public-articles");return res.ok?res.json():[]},
    refetchInterval:60000,staleTime:15000,retry:1
  });
  const stories=selectStories(data,archive);
  return <section id="blog" className={c.blog} data-archive={archive}>
    <div className={c.container}>
      <div className={c.heading}>{archive?<div className={c.lead}><small>LogaXP journal</small><h1>From the <em>blog.</em></h1><p>Design decisions, engineering lessons and stories from our products.</p></div>:<><h2>From the <em>blog.</em></h2><Link href="/blog">All articles <ArrowRight size={18}/></Link></>}</div>
      <div className={c.grid}>{stories.map((post,i)=><Link key={post.href} href={post.href} className={c.card}>
        <div className={c.cover}><Cover src={post.image} fallback={notes[i%3].image}/></div>
        <h3>{post.title}<ArrowUpRight size={22}/></h3>
      </Link>)}</div>
    </div>
  </section>
}
