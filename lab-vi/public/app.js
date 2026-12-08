const $ = id => document.getElementById(id);
let password = '';
let connected = false;
let busy = false;
const labels = { queued: 'Đang chờ', running: 'Đang chạy', completed: 'Hoàn tất mô phỏng', failed: 'Lỗi mô phỏng', cancelled: 'Đã dừng' };
async function api(path, body) {
  const res = await fetch(path, { method: body === undefined ? 'GET' : 'POST',
    headers: { 'X-Lab-Password': password, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) { connected = false; $('add').disabled = true; $('connection').textContent = 'Chưa kết nối'; }
    throw new Error(data.message);
  }
  return data;
}
function node(tag, text, parent) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function render(jobs) {
  const root = $('jobs');
  root.replaceChildren();
  $('summary').textContent = 'Tổng: ' + jobs.length + ' | Đang chạy: ' + jobs.filter(j => j.state === 'running').length + ' | Đang chờ: ' + jobs.filter(j => j.state === 'queued').length;
  for (const job of [...jobs].reverse()) {
    const card = node('article', '', root);
    node('h3', 'Tác vụ #' + job.id + ' — ' + labels[job.state], card);
    const controls = node('div', '', card);
    const actions = ['queued','running'].includes(job.state) ? [['cancel','Dừng tác vụ']] : job.state === 'cancelled' ? [['resume','Khôi phục'],['delete','Xóa']] : [['delete','Xóa']];
    for (const [action,label] of actions) {
      const button = node('button', label, controls);
      button.onclick = async () => {
        try { await api('/api/jobs/' + job.id + '/' + action, {}); await refresh(); }
        catch (err) { $('message').textContent = err.message; }
      };
    }
    const list = node('ul', '', card);
    for (const event of job.events) node('li', new Date(event.at).toLocaleTimeString('vi-VN') + ' · ' + event.message, list);
  }
}
async function refresh() {
  if (!connected || busy) return;
  busy = true;
  try { render((await api('/api/jobs')).jobs); }
  catch (err) { $('message').textContent = err.message; }
  finally { busy = false; }
}
$('login').onsubmit = async event => {
  event.preventDefault();
  connected = false;
  $('add').disabled = true;
  password = $('password').value;
  try {
    const data = await api('/api/jobs');
    connected = true;
    $('password').value = '';
    $('connection').textContent = 'Đã kết nối';
    $('message').textContent = '';
    $('add').disabled = false;
    render(data.jobs);
  } catch (err) { password = ''; $('connection').textContent = err.message; }
};
$('create').onsubmit = async event => {
  event.preventDefault();
  if (!connected) return;
  $('add').disabled = true;
  try { await api('/api/jobs', { scenario: $('scenario').value }); $('message').textContent = ''; await refresh(); }
  catch (err) { $('message').textContent = err.message; }
  finally { $('add').disabled = !connected; }
};
setInterval(refresh, 1000);
