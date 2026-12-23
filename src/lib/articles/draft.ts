export type Draft = {title: string; summary: string; body: string};

export function readDraft(raw: unknown): Draft | null {
  if (!raw || typeof raw !== "object") return null;
  const {title,summary,body} = raw as Partial<Draft>;
  if (typeof title !== "string" || typeof summary !== "string" || typeof body !== "string") return null;
  if (title.trim().length < 3 || title.length > 180 || summary.length > 320 || body.trim().length < 50) return null;
  return { title: title.trim(), summary: summary.trim(), body: body.trim() };
}