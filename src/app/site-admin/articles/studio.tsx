"use client";
import {createContext, useContext, useEffect, useState, type ReactNode} from "react";
import {useAuthStore} from "@/logaxp/stores/useAuthStore";
import type {Draft} from "@/logaxp/lib/articles/draft";
import "./studio.css";

export const blank = {title:"",summary:"",body:"",image:"/images/4.png"};
function useArticle() {
  const [article,setArticle] = useState(blank);
  const [brief,setBrief] = useState("");
  const [proposal,setProposal] = useState<Draft | null>(null);
  const [backup,setBackup] = useState<typeof blank | null>(null);
  const unsaved = Boolean(article.title || article.body || article.summary || brief || proposal || article.image !== blank.image);
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => {event.preventDefault(); event.returnValue = true;};
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);
  return {article,setArticle,brief,setBrief,proposal,setProposal,backup,setBackup};
}
const Studio = createContext<ReturnType<typeof useArticle>|null>(null);
export function useStudio() {
  const value = useContext(Studio);
  if (!value) throw Error("Missing article studio");
  return value;
}
function Workspace({children}:{children:ReactNode}) {
  const studio = useArticle();
  return <Studio.Provider value={studio}><div className="article-studio">{children}</div></Studio.Provider>;
}
export default function Layout({children}:{children:ReactNode}) {
  const id = useAuthStore(s=>s.user?.id);
  return <Workspace key={id}>{children}</Workspace>;
}