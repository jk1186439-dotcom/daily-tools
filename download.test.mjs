import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html = readFileSync(new URL('index.html', import.meta.url), 'utf8');
const elements = Object.fromEntries([...html.matchAll(/ id="(\w+)"/g)].map(m=>[m[1], {}]));
const sandbox = {document:{
  getElementById: id=>elements[id],
  addEventListener(event, callback) { if (event === 'input') this.input = callback; }
}};
runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], sandbox);
const {estimate, duration} = sandbox;

for (const [size, unit, speed, rate, done, expected] of [
  [5,'GB',100,'Mbps',0,400],
  [5,'GB',100,'MB/s',0,50],
  [1,'GiB',1,'MiB/s',50,512],
  [1,'MiB',1,'MiB/s',0,1],
  [1,'TB',1,'Gbps',0,8000],
  [2,'MB',500,'KB/s',75,1],
  [1,'MB',100,'MB/s',0,1],
  [1,'GB',0,'Mbps',100,0]
]) {
  test([size, unit, speed, rate, done+'%'].join(' '), ()=>{
    assert.equal(estimate(size,unit,speed,rate,done).seconds,expected);
  });
}
test('bounds', ()=>{
  for (const bad of [0, -1, NaN, Infinity]) {
    assert.throws(()=>estimate(bad,'GB',5,'Mbps',0), /文件大小/);
    assert.throws(()=>estimate(5,'GB',bad,'Mbps',10), /速度/);
  }
  assert.throws(()=>estimate(1,'GB',1,'Mbps',101), /进度/);
  assert.throws(()=>estimate(1e300,'TB',1,'Mbps',0), /范围/);
});
test('time formatting', ()=>{
  assert.equal(duration(0),'下载完成');
  assert.equal(duration(90061),'1 天 1 小时 1 分 1 秒');
  assert.equal(duration(3600),'1 小时');
});
test('input updates and invalidation', ()=>{
  for (const [id,value] of Object.entries({size:'5',unit:'GB',speed:'100',rate:'Mbps',done:'0'})) {
    elements[id].value = value;
  }
  sandbox.document.input();
  assert.equal(elements.eta.textContent,'6 分 40 秒');
  assert.match(elements.detail.textContent,/12\.5 MB\/s/);
  elements.speed.value = '';
  sandbox.document.input();
  assert.equal(elements.eta.textContent,'等待输入');
  elements.done.value = '100';
  sandbox.document.input();
  assert.equal(elements.eta.textContent,'下载完成');
});
