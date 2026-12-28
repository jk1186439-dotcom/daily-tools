import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('recording.html',import.meta.url),'utf8');
const ui=Object.fromEntries([...html.matchAll(/ id="(\w+)"/g)].map(m=>[m[1],{style:{}}]));
const ctx={document:{getElementById:id=>ui[id],addEventListener(){}}};
runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
const {calculate:calc,duration,render}=ctx;
test('GB, blank reserve and exact result',()=>{
  assert.equal(calc(10,1,20,'GB').seconds,3600);
  assert.equal(calc(10,'',20,'GB').seconds,4000);
  assert.equal(duration(3600),'1 小时');
});
test('GiB floors fractional seconds',()=>{
  assert.equal(calc(1,0,8,'GiB').seconds,1073);
  assert.equal(duration(90061),'1 天 1 小时 1 分 1 秒');
});
test('decimal subtraction stays exact',()=>{
  const r=calc('.3','.1','0.8','GB');
  assert.equal(r.amount,'0.2');assert.equal(r.seconds,2000);
  assert.equal(duration(calc('.001',0,20,'GB').seconds),'不足 1 秒');
});
test('invalid and out-of-range inputs',()=>{
  for(const row of [['',0,2],[2,0,''],[2,0,0],[-1,0,2],[1,-1,2],[1,2,2],[1,0,-1],['abc',0,2],[1,0,'1e3'],[1,0,'.0000000001'],[999999999999,0,'.000000001']])assert.throws(()=>calc(...row,'GB'));
  assert.throws(()=>calc(1,0,1,'bad'));
});
test('reset, empty storage, stale output removal and recovery',()=>{
  ui.reset.onclick();assert.equal(ui.result.textContent,'1 小时');
  ui.reserve.value='10';render();assert.equal(ui.result.textContent,'空间不足');
  ui.reserve.value='11';render();assert.equal(ui.detail.textContent,'');assert.ok(ui.track.hidden);
  ui.reset.onclick();assert.equal(ui.used.style.width,'90%');assert.equal(ui.track.hidden,false);
  assert.equal(calc(0,0,20,'GB').share,0);
});
