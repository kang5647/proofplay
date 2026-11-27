import {test} from 'node:test';import assert from 'node:assert/strict';
import {initial,move,nextCell,shortestRoute,replay,won,LIMIT,BLOCKED} from '../src/game.mjs';
test('four deliveries and return are all required',()=>{const r=shortestRoute(),s=replay(r);assert.equal(r.length,28);assert.ok(won(s));assert.ok(!won(replay(r.slice(0,-1))));assert.ok(!won(initial()));});
test('edges cannot wrap into another row',()=>{for(let row=0;row<7;row++){assert.equal(nextCell(row*7,3),null);assert.equal(nextCell(row*7+6,1),null);}assert.equal(nextCell(0,0),null);assert.equal(nextCell(48,2),null);});
test('walls reject moves and cannot change state',()=>{let s=initial();s=move(s,0);s=move(s,1);s=move(s,1);s=move(s,1);assert.throws(()=>move(s,1),/blocked/);assert.equal(s.steps,4);});
test('stale sequence and closed sessions reject moves',()=>{assert.throws(()=>move(initial(),0,1),/Stale/);assert.throws(()=>move({...initial(),status:2},0),/no longer/);});
test('40-move budget is enforced independently of completion',()=>{let s=initial();for(let i=0;i<LIMIT;i++)s=move(s,i%2?2:0);assert.throws(()=>move(s,0),/40/);assert.ok(!won(s));});
test('invalid direction and out-of-range position reject',()=>{for(const d of [-1,4,256,NaN,1.5])assert.equal(nextCell(42,d),null);for(const p of [-1,49,100,NaN])assert.equal(nextCell(p,0),null);});
test('every legal street transition has a reverse',()=>{for(let p=0;p<49;p++){if(BLOCKED.has(p))continue;for(let d=0;d<4;d++){const n=nextCell(p,d);if(n!==null)assert.equal(nextCell(n,(d+2)%4),p);}}});
