// サーバから配信された場合は同一オリジン、HTMLを直接開いた場合はlocalhost:3000へ
const BASE = location.protocol.startsWith('http') ? location.origin : 'http://localhost:3000';
const API = `${BASE}/api/memos`;
const $ = (id) => document.getElementById(id);

async function call(method, path = '', body) {
  try {
    const res = await fetch(API + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    $('result').textContent = `${method} ${path || '/'} → ${res.status}\n` +
      (text ? JSON.stringify(JSON.parse(text), null, 2) : '');
  } catch (e) {
    $('result').textContent = `通信エラー: ${e.message}`;
  }
}

const id = () => `/${$('id').value}`;
const content = () => ({ content: $('content').value });

const actions = {
  list: () => call('GET'),
  get: () => call('GET', id()),
  create: () => call('POST', '', content()),
  update: () => call('PUT', id(), content()),
  remove: () => call('DELETE', id()),
};

document.querySelector('.actions').addEventListener('click', (e) => actions[e.target.dataset.action]?.());
