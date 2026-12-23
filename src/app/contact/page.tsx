import { demos } from "../demo/topics";
import Enquiry from "./Enquiry";
import { projectBrief } from "../services/scope";

export default async function ContactPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { project, features, demo } = await searchParams;
  const topic = typeof demo === "string" && Object.hasOwn(demos, demo) ? demos[demo] : "";
  const brief = topic ? "I’d like to schedule a walkthrough of " + topic + "." : projectBrief(typeof project === "string" ? project : "", typeof features === "string" ? features : "");
  return <Enquiry key={brief} brief={brief} demo={!!topic}/>;
}
