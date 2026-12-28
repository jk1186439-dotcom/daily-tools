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
const calculator = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .filter(([,script]) => script.includes('function estimate('));
assert.equal(calculator.length,1);
runInNewContext(calculator[0][1], sandbox);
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
test('target rates and boundaries', ()=>{
  assert.match(sandbox.target(1,'GB','1',60), /133.3 Mbps · 预计能/);
  assert.match(sandbox.target(1,'GiB','1',60.1), /143.2 Mbps · 当前速度不足/);
  assert.match(sandbox.target(1,'MB','0',10), /大于 0/);
  assert.equal(sandbox.target(0,'GB','5',0),'');
  assert.equal(sandbox.target(2,'GB','',100),'');
});
test('progress changes feasibility and invalid inputs clear it', ()=>{
  for(const [id,value] of Object.entries({size:'6',unit:'GB',speed:'100',rate:'Mbps',done:'0',minutes:'4'})) elements[id].value=value;
  sandbox.document.input();
  assert.match(elements.goal.textContent,/200 Mbps · 当前速度不足/);
  elements.done.value='50';
  sandbox.document.input();
  assert.match(elements.goal.textContent,/100 Mbps · 预计能/);
  elements.speed.value='';
  sandbox.document.input();
  assert.equal(elements.goal.textContent,'');
});

test('deadline byte budget and surplus', ()=>{
  assert.match(sandbox.budget(3,'GB',100,'Mbps',4), /3 GB · 刚好下完/);
  assert.match(sandbox.budget(3,'GB',99,'Mbps',4), /2.97 GB · 还差约 0.03 GB/);
  assert.match(sandbox.budget(1,'GiB',2,'MiB/s',10), /余量约 0.17188 GiB/);
  assert.match(sandbox.budget(12,'MB',500,'KB/s',0.5), /15 MB · 余量约 3 MB/);
});
test('deadline budget rejects invalid or missing values', ()=>{
  for(const m of ['',0,-3,Infinity,'bad']) assert.equal(sandbox.budget(1,'GB',1,'Mbps',m),'');
  assert.equal(sandbox.budget(0,'GB',1,'Mbps',2),'');
  assert.match(sandbox.budget(2,'MB',1,'Gbps',1e308),/超出/);
});
test('changing progress and clearing speed update budget', ()=>{
  for(const [id,value] of Object.entries({size:'6',unit:'GB',speed:'100',rate:'Mbps',done:'0',minutes:'4'})) elements[id].value=value;
  sandbox.document.input();
  assert.match(elements.budget.textContent,/还差约 3 GB/);
  elements.done.value='75'; sandbox.document.input();
  assert.match(elements.budget.textContent,/余量约 1.5 GB/);
  elements.speed.value=''; sandbox.document.input();
  assert.equal(elements.budget.textContent,'');
});

test('decimal deadlines agree with the capacity estimate', ()=>{
  assert.match(sandbox.target(1.8,'MB','0.03',1.8), /预计能按时完成/);
  assert.match(sandbox.budget(1.8,'MB',1,'MB/s','0.03'), /刚好下完/);
  assert.match(sandbox.target(1.800001,'MB','0.03',1.800001), /当前速度不足/);
});
test('decimal sizes round up only for real partial seconds', ()=>{
  assert.equal(estimate(4.03,'MB',10,'KB/s',0).seconds,403);
  assert.equal(estimate(4.030001,'MB',10,'KB/s',0).seconds,404);
  assert.equal(estimate(1e-12,'MB',10,'KB/s',0).seconds,1);
});

test('quota comparison converts binary units and small shortfalls', ()=>{
  const q = sandbox.coverage;
  assert.match(q(1,'GiB',0,'1'),/还差约 0.073742 GB/);
  assert.match(q(1001,'MB',0,'1'),/还差约 1 MB/);
  assert.match(q(6,'GB',50,'3'),/刚好/);
  assert.match(q(6,'GB',75,'3'),/剩余流量约 1.5 GB/);
});
test('empty, invalid, zero quota and completed download', ()=>{
  const q = sandbox.coverage;
  assert.equal(q(1,'GB',0,''),'');
  for(const v of [-1,'bad',Infinity]) assert.match(q(1,'GB',0,v),/非负数/);
  assert.match(q(1,'GB',0,'0'),/还差约 1 GB/);
  assert.equal(q(1,'GB',100,'0'),'');
  assert.equal(q(0,'GB',0,'2'),'');
});
test('quota works without a speed, clears when size is removed', ()=>{
  for(const [id,value] of Object.entries({size:'6',unit:'GB',speed:'',rate:'Mbps',done:'50',quota:'2'})) elements[id].value=value;
  sandbox.document.input();
  assert.match(elements.coverage.textContent,/还差约 1 GB/);
  assert.equal(elements.eta.textContent,'等待输入');
  elements.size.value=''; sandbox.document.input();
  assert.equal(elements.coverage.textContent,'');
});
