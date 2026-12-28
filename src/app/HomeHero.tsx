import {validFeature,heroSlug,templates,themes} from "../lib/heroSchedule";
import ScheduledHero from "./ScheduledHero";
import HeroView from "./HeroView";

async function scheduledHero() {
  const base=(process.env.PUBLIC_ARTICLES_API_URL || process.env.API_INTERNAL_URL ||
    "https://api.logaxp.com/api/v1").replace(/\/+$/, "");
  try {
    const res=await fetch(base+"/showcases/"+heroSlug,{next:{revalidate:60},signal:AbortSignal.timeout(1800)});
    if(!res.ok)return;
    const item=await res.json();
    if(item?.slug===heroSlug && item.status==="PUBLISHED" && Date.parse(item.publishedAt)<=Date.now()){
      if (Array.isArray(item.content?.heroes)) return item.content.heroes.filter(validFeature);
    }
  } catch { /* A publishing outage must leave the original hero usable. */ }
}

export default async function HomeHero({preview}:{preview?:string}){
  const theme = themes.find(t => t.toLowerCase().replace(" ", "-") === preview);
  if(process.env.NODE_ENV==="development" && theme) return <HeroView feature={{theme,...templates[theme],start:"",end:""}}/>;
  const rows = await scheduledHero();
  return rows?.length ? <ScheduledHero rows={rows} initialTime={Date.now()}/> : <HeroView/>;
}