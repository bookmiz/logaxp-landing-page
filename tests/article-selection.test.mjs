import test from "node:test";
import assert from "node:assert/strict";
import {notes,selectStories} from "../src/lib/articles/notes.ts";

const time = Date.parse("2026-12-22T12:00:00Z");
const live = [1,2,3,4].map(i=>({slug:"product-"+i,title:"Product "+i,
  publishedAt:new Date(time-1000*i).toISOString()}));
const original={slug:"attendance-before-payroll",title:"Check attendance before approving hours",publishedAt:"2026-09-08T22:39:41.132Z"};
test("three readable notes fill an empty or unavailable feed",()=>{
  assert.equal(selectStories([]).length,3);
  for(const note of notes) assert.ok(note.paragraphs.length>=3);
});
test("each published article replaces one card, newest first",()=>{
  for(let i=0;i<=4;i++){
    const rows=selectStories(live.slice(0,i).reverse(),false,time);
    assert.equal(rows.length,3);
    assert.deepEqual(rows.filter(r=>!r.href.includes("/notes/")).map(r=>r.slug),live.slice(0,Math.min(i,3)).map(r=>r.slug));
  }
});
test("archive preserves seed entries, republication qualifies, duplicate and unpublished posts stay out",()=>{
  assert.equal(selectStories([original],true,time).length,4);
  assert.equal(selectStories([original],false,time)[0].slug,notes[0].slug);
  assert.equal(selectStories([{...original,publishedAt:live[0].publishedAt}],false,time)[0].slug,original.slug);
  const selected=selectStories([live[0],live[0],{...live[1],status:"DRAFT"},{...live[2],publishedAt:"2030-01-01"},{...live[3],slug:"../admin"}],false,time);
  assert.equal(selected.filter(r=>r.href.includes("/notes/")).length,2);
});
