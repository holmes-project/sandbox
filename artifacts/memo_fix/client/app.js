'use strict';

// APサーバのURL（ポートを変えた場合はここを変更）
const API_BASE = 'http://localhost:3000/api/memos';
const MAX_LENGTH = 16;

// ---- DOM ----
const createForm = document.getElementById('create-form');
const createInput = document.getElementById('create-input');
const createCounter = document.getElementById('create-counter');
const createButton = document.getElementById('create-button');
const memoList = document.getElementById('memo-list');
const emptyText = document.getElementById('empty');
const memoCount = document.getElementById('memo-count');
const messageEl = document.getElementById('message');

// 編集中のメモID（同時に編集できるのは1件）
let editingId = null;
let memos = [];

// ---- ユーティリティ ----

/** 文字数（絵文字も1文字として数える。サーバ側と同じ数え方） */
function countChars(text) {
  return [...text.trim()].length;
}

/** 入力欄の文字数表示とボタンの有効・無効を更新 */
function updateCounter(input, counter, button) {
  const length = countChars(input.value);
  const over = length > MAX_LENGTH;
  counter.textContent = `${length}/${MAX_LENGTH}`;
  counter.classList.toggle('is-over', over);
  input.classList.toggle('is-invalid', over);
  button.disabled = length === 0 || over;
}

function showMessage(text) {
  messageEl.textContent = text;
  messageEl.hidden = false;
}

function clearMessage() {
  messageEl.textContent = '';
  messageEl.hidden = true;
}

/** API呼び出し。エラー時はサーバの message を使って例外を投げる */
async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('サーバに接続できません。APサーバが起動しているか確認してください。');
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error((data && data.message) || `エラーが発生しました（${res.status}）`);
  }
  return data;
}

// ---- API ----
const api = {
  list: () => request(API_BASE),
  create: (content) => request(API_BASE, { method: 'POST', body: JSON.stringify({ content }) }),
  update: (id, content) =>
    request(`${API_BASE}/${id}`, { method: 'PUT', body: JSON.stringify({ content }) }),
  remove: (id) => request(`${API_BASE}/${id}`, { method: 'DELETE' }),
};

// ---- 描画 ----

function render() {
  memoList.replaceChildren(...memos.map((memo) =>
    memo.id === editingId ? createEditItem(memo) : createViewItem(memo)
  ));
  emptyText.hidden = memos.length > 0;
  memoCount.textContent = `${memos.length}件`;
}

function createButtonEl(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `btn ${className}`;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

/** 表示モードの行 */
function createViewItem(memo) {
  const li = document.createElement('li');
  li.className = 'memo-item';

  const content = document.createElement('span');
  content.className = 'memo-content';
  content.textContent = memo.content; // textContent で XSS を防ぐ

  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.append(
    createButtonEl('編集', 'btn-ghost', () => startEdit(memo.id)),
    createButtonEl('削除', 'btn-danger', () => deleteMemo(memo))
  );

  li.append(content, actions);
  return li;
}

/** 編集モードの行 */
function createEditItem(memo) {
  const li = document.createElement('li');
  li.className = 'memo-item';

  const wrap = document.createElement('div');
  wrap.className = 'input-wrap';

  const input = document.createElement('input');
  input.type = 'text';
  input.value = memo.content;
  input.setAttribute('aria-label', 'メモ本文を編集');

  const counter = document.createElement('span');
  counter.className = 'counter';
  wrap.append(input, counter);

  const saveButton = createButtonEl('保存', 'btn-primary', () => saveEdit(memo.id, input, saveButton));
  const cancelButton = createButtonEl('取消', 'btn-ghost', cancelEdit);

  input.addEventListener('input', () => updateCounter(input, counter, saveButton));
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return; // 日本語変換中の Enter は無視
    if (e.key === 'Enter' && !saveButton.disabled) saveEdit(memo.id, input, saveButton);
    if (e.key === 'Escape') cancelEdit();
  });

  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.append(saveButton, cancelButton);

  li.append(wrap, actions);
  updateCounter(input, counter, saveButton);

  // 描画後にフォーカス
  requestAnimationFrame(() => {
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });
  return li;
}

// ---- 操作 ----

/** F2: 一覧取得 */
async function loadMemos() {
  try {
    memos = await api.list();
    clearMessage();
  } catch (err) {
    memos = [];
    showMessage(err.message);
  }
  render();
}

/** F1: 作成 */
async function createMemo(e) {
  e.preventDefault();
  if (createButton.disabled) return;

  createButton.disabled = true;
  try {
    await api.create(createInput.value);
    createInput.value = '';
    clearMessage();
    await loadMemos();
  } catch (err) {
    showMessage(err.message);
  } finally {
    updateCounter(createInput, createCounter, createButton);
    createInput.focus();
  }
}

function startEdit(id) {
  editingId = id;
  clearMessage();
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

/** F4: 更新 */
async function saveEdit(id, input, saveButton) {
  saveButton.disabled = true;
  try {
    await api.update(id, input.value);
    editingId = null;
    clearMessage();
    await loadMemos();
  } catch (err) {
    showMessage(err.message);
    saveButton.disabled = false;
  }
}

/** F5: 削除 */
async function deleteMemo(memo) {
  if (!confirm(`「${memo.content}」を削除しますか？`)) return;
  try {
    await api.remove(memo.id);
    if (editingId === memo.id) editingId = null;
    clearMessage();
    await loadMemos();
  } catch (err) {
    showMessage(err.message);
  }
}

// ---- 初期化 ----
createInput.addEventListener('input', () => updateCounter(createInput, createCounter, createButton));
createForm.addEventListener('submit', createMemo);
updateCounter(createInput, createCounter, createButton);
loadMemos();
