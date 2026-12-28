export const heroSlug = "logaxp-home-heroes";
export const themes = ["Christmas","New Year","New-Year Balloons","Valentine","Easter","Independence","July Fourth","Thanksgiving","Loga Day","Countdown","Product"] as const;
export type Feature = {
  theme:typeof themes[number]; title:string; accent:string; message:string;
  product:string; start:string; end:string;
};
export const templates: Record<Feature["theme"],Pick<Feature,"title"|"accent"|"message"|"product">> = {
  Christmas:{title:"Merry Christmas",accent:"from LogaXP",message:"To the teams building businesses with our software, thank you for making us part of your year.",product:""},
  "New Year":{title:"Happy New Year",accent:"from LogaXP",message:"What will you build this year? We design and develop web and mobile apps for growing businesses.",product:""},
  "New-Year Balloons":{title:"Happy New Year",accent:"from LogaXP",message:"Let the old year go. Bring us the idea you want to see take off in the new one.",product:""},
  Valentine:{title:"Built with love",accent:"at LogaXP",message:"This Valentine's Day, we celebrate the people behind every app, from the first idea to the first user.",product:""},
  Easter:{title:"Happy Easter",accent:"from LogaXP",message:"Here's to fresh starts and the ideas you're ready to bring to life.",product:""},
  Independence:{title:"Happy Independence Day,",accent:"Nigeria",message:"Celebrating the Nigerian founders, makers and teams building software with us.",product:""},
  "July Fourth":{title:"Happy Fourth of July",accent:"from LogaXP",message:"Celebrating the people and small businesses turning bold ideas into something real across America.",product:""},
  Thanksgiving:{title:"Thankful",accent:"for you",message:"To everyone who trusted LogaXP with an idea this year, thank you. Happy Thanksgiving!",product:""},
  "Loga Day":{title:"Happy Loga Day",accent:"from LogaXP",message:"Today we celebrate the people behind LogaXP and every business that builds with us.",product:""},
  Countdown:{title:"The countdown",accent:"is on",message:"Something new from LogaXP arrives when the clock hits zero.",product:""},
  Product:{title:"One event.",accent:"Every ticket",message:"Meet GatherPlux, built by LogaXP to take your guests from registration to check-in.",product:"GatherPlux"}
};
export function validFeature(item:unknown):item is Feature {
  if(!item || typeof item!=="object") return false;
  const f=item as Feature;
  return themes.includes(f.theme) && typeof f.product==="string" &&
    [f.title,f.accent,f.message,f.start,f.end].every(s=>typeof s==="string" && s.trim()) &&
    f.title.length<=32 && f.accent.length<=32 && f.message.length<=165 &&
    Date.parse(f.start)<Date.parse(f.end);
}
export function activeFeature(rows:unknown,now:number):Feature|undefined{
  if(!Array.isArray(rows))return;
  return rows.find(f=>validFeature(f) && Date.parse(f.start)<=now && now<Date.parse(f.end));
}
export function conflict(rows:Feature[]) {
  return rows.some((item,i)=>rows.slice(i+1).some(other=>
    Date.parse(item.start)<Date.parse(other.end) && Date.parse(other.start)<Date.parse(item.end)));
}
/** The year a New Year campaign welcomes: the one it ends in, or the nearest New Year when undated. */
export function heroYear(end:string,now:number){
  const date=new Date(Number.isNaN(Date.parse(end))?now:Date.parse(end));
  return date.getUTCFullYear()+(date.getUTCMonth()>=6?1:0);
}

/** A countdown runs to the end of its campaign, so the next hero takes over at zero. Undated previews run to New Year. */
export function countdownTarget(end:string,now:number){
  const date=Date.parse(end);
  return Number.isNaN(date) ? +new Date(new Date(now).getFullYear()+1,0,1) : date;
}
export function countdownParts(seconds:number){
  return {days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60};
}
