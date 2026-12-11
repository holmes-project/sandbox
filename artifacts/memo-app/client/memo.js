// 未認証（Cookieにトークンが無い・期限切れ）ならログインページへ
const token = document.cookie.match(/(?:^|; )token=([^;]+)/)?.[1];
if (!token) location.replace('login.html');

const $ = (id) => document.getElementById(id);
const toLogin = () => {
  document.cookie = 'token=; Max-Age=0; path=/';
  location.replace('login.html');
};

async function api(method, id = '', body) {
  const res = await fetch(`/api/memos/${id}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401) return toLogin();
  const data = res.status === 204 ? { message: `ID ${id} を削除しました` } : await res.json();
  $('out').textContent = `${res.status}\n${JSON.stringify(data, null, 2)}`;
}

$('list').onclick = () => api('GET');
$('get').onclick = () => api('GET', $('target-id').value);
$('delete').onclick = () => api('DELETE', $('target-id').value);
$('create').onclick = () => api('POST', '', { content: $('new-content').value });
$('update').onclick = () => api('PUT', $('edit-id').value, { content: $('edit-content').value });
$('logout').onclick = toLogin;
