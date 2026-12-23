import { notFound } from "next/navigation";
import Link from "next/link";
import { getArticle } from "../../../lib/articles/server";
import { Reader } from "../Reader";
type Props={params:Promise<{id:string}>};
export async function generateMetadata({params}:Props){
  const {id}=await params;
  const item=await getArticle(id).catch(()=>null);
  return {title:item?.title??"Article",description:item?.shortDescription,alternates:{canonical:"/blog/"+id}};
}
export default async function Article({params}:Props){
  const item=await getArticle((await params).id).catch(()=>undefined);
  if(item===undefined)return <main className="mx-auto max-w-3xl py-24 px-6">This article is temporarily unavailable. <Link className="underline" href="/blog">Read more articles</Link></main>;
  if(!item)notFound();
  return <Reader title={item.title} image={item.heroUrl} paragraphs={(item.description||item.shortDescription||"").split(/\n\s*\n/)}
    category={new Date(item.publishedAt!).toLocaleDateString("en-US",{dateStyle:"long",timeZone:"UTC"})}/>;
}
