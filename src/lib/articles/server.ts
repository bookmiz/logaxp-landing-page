import "server-only";
import { cache } from "react";
import type { Post } from "./notes";

// Public GETs only. No session headers, database credentials or write requests.
const base = (process.env.PUBLIC_ARTICLES_API_URL || process.env.API_INTERNAL_URL ||
  "https://api.logaxp.com/api/v1").replace(/\/+$/, "");

async function read(path:string) {
  const response=await fetch(base+"/showcases"+path,{cache:"no-store",signal:AbortSignal.timeout(6500)});
  if(response.status===404) return null;
  if(!response.ok) throw new Error("Article service unavailable");
  return response.json();
}

export async function listArticles():Promise<Post[]>{
  const result=await read("?category=articles&pageSize=50");
  if(!Array.isArray(result?.items)) throw new Error("Invalid article response");
  return result.items.map(({slug,title,shortDescription,publishedAt,heroUrl,status}:Post)=>
    ({slug,title,shortDescription,publishedAt,heroUrl,status}));
}

export const getArticle=cache(async(slug:string):Promise<Post|null>=>{
  if(!/^[a-z0-9_-]+$/i.test(slug)) return null;
  const row=await read("/"+encodeURIComponent(slug));
  return row?.status==="PUBLISHED" && Date.parse(row.publishedAt)<=Date.now() &&
    row.categories?.some((c:{category:{slug:string}})=>c.category.slug==="articles") ? row : null;
});
