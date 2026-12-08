import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import { createLab } from './server.mjs';

test('Giao diện tiếng Việt, bảo vệ API và hàng đợi mô phỏng', async t => {
  const app = createLab({port:0, password:'fixture-only', delayMs:250});
  const url = await app.start();
  t.after(() => app.close());
  const call = (path, body, extra = {}) => fetch(url + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {'X-Lab-Password':'fixture-only', ...(body === undefined ? {} : {'Content-Type':'application/json'}), ...extra},
    ...(body === undefined ? {} : {body:JSON.stringify(body)})
  });
  const html = await fetch(url);
  assert.equal(html.status,200);
  assert.match(await html.text(), /lang="vi"/);
  assert.equal((await fetch(url+'/api/jobs')).status,401);
  assert.equal((await call('/api/jobs',undefined,{'X-Lab-Password':'wrong'})).status,401);
  assert.equal((await call('/api/jobs',{}, {Origin:'https://example.invalid'})).status,403);
  assert.equal((await call('/api/jobs',{scenario:'ok',extra:'invalid'})).status,400);
  const one = await (await call('/api/jobs',{scenario:'ok'})).json();
  const two = await (await call('/api/jobs',{scenario:'error'})).json();
  assert.equal(one.job.state,'running');
  assert.equal(two.job.state,'queued');
  assert.equal((await call('/api/jobs/'+two.job.id+'/cancel',{})).status,200);
  assert.equal((await call('/api/jobs/'+two.job.id+'/resume',{})).status,200);
  const read = async () => (await (await call('/api/jobs')).json()).jobs;
  let jobs;
  for(let n=0;n<50;n++){
    jobs=await read();
    if(jobs.some(j=>j.id===two.job.id && j.state==='failed'))break;
    await setTimeout(25);
  }
  assert.equal(jobs.find(j=>j.id===one.job.id).state,'completed');
  assert.equal(jobs.find(j=>j.id===two.job.id).state,'failed');
  assert.equal((await call('/api/jobs/'+two.job.id+'/delete',{})).status,200);
  assert.equal((await read()).length,1);
});
test('Tác vụ đang chạy có thể dừng, khôi phục và xóa sau khi dừng', async t => {
  const app=createLab({port:0,password:'test',delayMs:10000});
  const origin=await app.start();
  t.after(()=>app.close());
  const send=(path,body)=>fetch(origin+path,{method:'POST',headers:{'X-Lab-Password':'test','Content-Type':'application/json'},body:JSON.stringify(body)});
  const {job}=await (await send('/api/jobs',{scenario:'ok'})).json();
  const path='/api/jobs/'+job.id;
  assert.equal((await send(path+'/delete',{})).status,409);
  assert.equal((await send(path+'/cancel',{})).status,200);
  assert.equal((await send(path+'/resume',{})).status,200);
  assert.equal((await send(path+'/cancel',{})).status,200);
  assert.equal((await send(path+'/delete',{})).status,200);
});
