import { notes } from "../../../../lib/articles/notes";
import { notFound } from "next/navigation";
import { Reader } from "../../Reader";
type Props = {params:Promise<{slug:string}>};
export function generateStaticParams(){return notes.map(({slug})=>({slug}))}
async function note({params}:Props){
  const {slug}=await params;
  return notes.find(item=>item.slug===slug)??notFound();
}
export async function generateMetadata(props:Props){
  const item=await note(props);
  return {title:item.title,description:item.shortDescription};
}
export default async function Note(props:Props){return <Reader {...(await note(props))}/>}
