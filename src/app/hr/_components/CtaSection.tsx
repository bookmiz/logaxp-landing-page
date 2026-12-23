
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function CtaSection(){return <><section id="demo" className="hr-final"><p className="hr-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p><h2>Make room for<br /><span>better work.</span></h2><p>Tell us what your team needs. Let’s explore how LogaXP can help.</p><div className="hr-actions"><Link href="/contact" className="hr-primary">Request a demo <ArrowUpRight size={17}/></Link><Link href="/admin/signup" className="hr-secondary">Create a workspace</Link></div></section></>}
