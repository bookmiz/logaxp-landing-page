export const notes = [
  {
    slug: "the-second-ticket-scan", category: "Product design", image: "/images/journal-portal.webp",
    title: "One ticket. Two scans.",
    shortDescription: "A crowded entrance is a good place to find out what a check-in screen really needs.",
    paragraphs: [
      "A guest hands over a phone. The volunteer scans the pass, the screen goes blank for a second, and the guest steps forward. A second volunteer scans the same pass. What should the screen say?",
      "“Invalid ticket” puts the volunteer in an awkward position. The ticket may be genuine. The second scan may be the first sign that the original check-in worked. A better response gives the team a concrete fact to act on, such as “Already checked in at Gate B, 7:42 PM.”",
      "That detail changes the design of the system underneath. The first scan needs to record the entrance and time in one operation. If two devices check the same ticket together, only one should record an admission. A retry should retrieve that decision.",
      "Try a rehearsal with two phones, a printed pass and a volunteer who has never used the app. Ask the volunteer to explain what happened after the second scan. If they have to call the developer, the screen still needs work."
    ]
  },
  {
    slug: "a-receipt-after-the-chat", category: "Engineering", image: "/images/journal-ribbon.webp",
    title: "Receipts that last",
    shortDescription: "Designing a payment record that a shop owner can still find six months after a sale.",
    paragraphs: [
      "A customer sends a screenshot on Tuesday. The shop dispatches the order. Six months later, someone needs the receipt and the person who handled the sale has changed phones.",
      "Start with a question the shop can answer. Does it know the order number, the amount or the approximate day of the sale? Build the search around those clues. A reference that exists only in a payment provider’s dashboard is a poor starting point for someone at the counter.",
      "Keep the order, payment and receipt linked but separate. One order can have a deposit and a balance. A payment attempt can fail. A corrected receipt should keep a trace of what changed. Treating those events as a single status makes ordinary questions difficult to answer.",
      "For a practical acceptance test, hand a colleague a date and a total. Ask them to find the right order, confirm how much was paid and retrieve the receipt without opening a chat. Watch where they hesitate."
    ]
  },
  {
    slug: "the-screen-the-audience-never-sees", category: "Behind the product", image: "/images/journal-bloom.webp",
    title: "Before it goes live",
    shortDescription: "Why Hearken gives the operator a private place to check a passage before it goes live.",
    paragraphs: [
      "In a live service, the person at the media desk is listening to one sentence while preparing the next passage. A speaker can switch chapters mid-thought. The congregation should be able to keep reading while the operator catches up.",
      "Hearken separates the operator’s preview from the audience display. A search changes what the operator sees. The public screen holds its place until the operator sends the selected passage live.",
      "Picture a rehearsal. Put a passage on the audience screen, search for a different one, then deliberately choose the wrong result. The original passage should stay visible while you correct the selection. Now send the right passage and check the reference from the back row.",
      "That small separation matters in other software too. A customer email, an invoice and a public announcement all benefit from a workspace where someone can make a mistake and correct it before anyone else sees it."
    ]
  }
];

export type Post = {
  slug:string; title:string; shortDescription?:string|null; publishedAt?:string|null;
  heroUrl?:string|null; description?:string; status?:string;
};

// The original four seeded posts stay in the archive. Republishing with a new date qualifies.
const originals = new Map([
  ["from-idea-to-useful-software","2026-09-08T22:39:40.195Z"],
  ["onboarding-with-clear-ownership","2026-09-08T22:39:40.777Z"],
  ["attendance-before-payroll","2026-09-08T22:39:41.132Z"],
  ["choosing-a-product-or-custom-build","2026-09-08T22:39:41.421Z"]
]);

export function selectStories(posts:Post[],archive=false,now=Date.now()){
  const seen = new Set<string>();
  const published = posts.filter(a=>a && typeof a.title==="string" && a.title.trim() && typeof a.slug==="string" &&
    /^[a-z0-9_-]+$/i.test(a.slug) && (!a.status || a.status==="PUBLISHED") &&
    a.publishedAt && Date.parse(a.publishedAt)<=now &&
    (archive || originals.get(a.slug)!==a.publishedAt))
    .sort((a,b)=>Date.parse(b.publishedAt!)-Date.parse(a.publishedAt!))
    .filter(a=>!seen.has(a.slug) && seen.add(a.slug));
  const stories = published.map(a=>({
    title:a.title,slug:a.slug,shortDescription:a.shortDescription,href:"/blog/"+a.slug,
    category:"Latest articles",image:a.heroUrl
  }));
  const remaining=notes.filter(n=>!seen.has(n.slug)).map(n=>({...n,href:"/blog/notes/"+n.slug}));
  const combined=[...stories,...remaining];
  return archive?combined:combined.slice(0,3);
}
