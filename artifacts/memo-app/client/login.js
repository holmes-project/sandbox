document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(new FormData(e.target))),
  });
  // 成功時はサーバがCookie(token)を設定済み
  if (res.ok) return location.replace('memo.html');
  document.getElementById('error').textContent = (await res.json()).error;
});
