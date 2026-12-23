import test from "node:test";
import assert from "node:assert/strict";
import { readDraft } from "../src/lib/articles/draft.ts";

const draft = {title:"A useful article",summary:"A summary",body:"## Introduction\n\nAn example with **formatting** that readers can use."};
test("draft validation keeps formatting and excludes extra response fields",()=>{
  assert.deepEqual(readDraft({...draft,extra:"unused"}),draft);
});
test("draft validation rejects incomplete or oversized results",()=>{
  for (const input of [null,{}, {...draft,title:" "}, {...draft,summary:"a".repeat(321)}, {...draft,body:"Too short"}])
    assert.equal(readDraft(input),null);
});