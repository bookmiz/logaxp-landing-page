export const projects = [
  { id:"web", name:"Web app", first:"Map the main customer journey and prototype the busiest screen." },
  { id:"mobile", name:"Mobile app", first:"Test the core task on a phone and agree on device and offline requirements." },
  { id:"internal", name:"Internal platform", first:"Follow one request across teams and define who can see or change it." },
  { id:"upgrade", name:"Existing software", first:"Review the current system and isolate the first change we can ship safely." },
];

export const features = [
  { id:"users", name:"User accounts", work:"Define sign-in, recovery and access rules." },
  { id:"payments", name:"Payments", work:"Plan checkout, refunds and transaction records." },
  { id:"automation", name:"AI & automation", work:"Identify repeatable steps and where a person must review the result." },
  { id:"integrate", name:"Integrations", work:"Check data formats, API access and sync failures." },
  { id:"analytics", name:"Reporting", work:"Agree on the metrics and who needs each report." },
  { id:"hosting", name:"Cloud hosting", work:"Plan deployment, monitoring and recovery." },
];

// Only predefined selections can populate the contact form.
export function projectBrief(id: string, selection: string) {
  const project = projects.find(item => item.id === id);
  if (!project) return "";
  const ids = new Set(selection.split(","));
  const names = features.filter(item => ids.has(item.id)).map(item => item.name);
  return [
    "Project: " + project.name,
    "Features: " + (names.join(", ") || "To be discussed"),
    "Please send a proposal with estimated costs and timing.",
  ].join("\n");
}
