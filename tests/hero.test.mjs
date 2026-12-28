import test from "node:test";
import assert from "node:assert/strict";
import {activeFeature,conflict,countdownParts,countdownTarget,heroYear,templates,validFeature} from "../src/lib/heroSchedule.ts";
const feature={...templates.Christmas,theme:"Christmas",start:"2026-12-21T00:00:00Z",end:"2026-12-31T00:00:00Z"};
const next={...templates["New Year"],theme:"New Year",start:feature.end,end:"2027-01-08T00:00:00Z"};
test("default before and after the schedule, exact handoff on the boundary",()=>{
 const list=[next,feature];
 assert.equal(activeFeature(list,Date.parse(feature.start)-1),undefined);
 assert.equal(activeFeature(list,Date.parse(feature.start)),feature);
 assert.equal(activeFeature(list,Date.parse(feature.end)),next);
 assert.equal(activeFeature(list,Date.parse(next.end)),undefined);
 assert.equal(conflict(list),false);
 assert.equal(conflict([feature,{...next,start:feature.start}]),true);
});
test("invalid campaigns leave the original homepage intact",()=>{
 for(const entry of [null,{}, {...feature,end:""}, {...feature,theme:"other"},{...feature,title:""}, {...feature,end:feature.start}]){
  assert.equal(validFeature(entry),false);
  assert.equal(activeFeature([entry],Date.parse(feature.start)),undefined);
 }
});
test("New Year heroes welcome the year ahead, not the one ending",()=>{
 const now=Date.parse("2026-12-27T12:00:00Z");
 assert.equal(heroYear("2027-01-08T00:00:00Z",now),2027);
 assert.equal(heroYear("2026-12-31T23:59:00Z",now),2027);
 assert.equal(heroYear("",now),2027);
 assert.equal(heroYear("",Date.parse("2027-01-03T12:00:00Z")),2027);
});

test("the countdown runs to the campaign end and hands over there",()=>{
 const now=Date.parse("2026-12-27T12:00:00Z"), end="2027-01-01T05:00:00Z";
 assert.equal(countdownTarget(end,now),Date.parse(end));
 assert.equal(countdownTarget("",now),+new Date(2027,0,1));
 assert.deepEqual(countdownParts(2*86400+3*3600+4*60+5),{days:2,hours:3,minutes:4,seconds:5});
 assert.deepEqual(countdownParts(0),{days:0,hours:0,minutes:0,seconds:0});
 const clock={...templates.Countdown,theme:"Countdown",start:"2026-12-27T00:00:00Z",end};
 const party={...templates["New Year"],theme:"New Year",start:end,end:"2027-01-08T00:00:00Z"};
 assert.equal(activeFeature([clock,party],Date.parse(end)-1),clock);
 assert.equal(activeFeature([clock,party],Date.parse(end)),party);
});
