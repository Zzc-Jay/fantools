const byId = id => document.getElementById(id);
const root = document.documentElement;
const main = byId('mainContent');
const drawer = byId('drawer');
const sidebar = document.querySelector('.sidebar');
const nav = byId('sidebarNav');
const search = byId('searchInput');
const compact = matchMedia('(max-width: 880px)');
document.querySelector('.skip').onclick = e => { e.preventDefault(); main.focus(); };
const groups = [...new Set(tools.map(t => t.group))];
search.placeholder = '搜索 ' + tools.length + ' 个工具…';

byId('year').textContent = new Date().getFullYear();
for (const el of document.querySelectorAll('[data-icon]')) {
  el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
}

function setTheme(night) {
  root.dataset.theme = night ? 'night' : 'day';
  const label = night ? '切换日间模式' : '切换夜间模式';
  byId('theme').title = label;
  byId('theme').setAttribute('aria-label', label);
}
setTheme(root.dataset.theme === 'night');
byId('theme').onclick = () => {
  setTheme(root.dataset.theme !== 'night');
  try { localStorage.setItem('zzc.theme', root.dataset.theme); } catch {}
};
window.addEventListener('storage', e => {
  if (e.key === 'zzc.theme') setTheme(e.newValue === 'night');
});

let timer;
function toast(message) {
  const notice = byId('copyToast');
  clearTimeout(timer);
  notice.textContent = message;
  notice.classList.add('show');
  timer = setTimeout(() => notice.classList.remove('show'), 2400);
}
function copyOutput(id) {
  const el = byId(id);
  return copyText(el.value ?? el.textContent);
}
async function copyText(text) {
  if (!text) return toast('暂无可复制的内容');
  try {
    await navigator.clipboard.writeText(text);
    toast('已复制到剪贴板');
  } catch {
    toast('浏览器无法复制，请选中内容手动复制');
  }
}
function boundedNumber(id) {
  const el = byId(id);
  const value = Math.min(+el.max, Math.max(+el.min, Math.trunc(el.valueAsNumber || +el.defaultValue)));
  el.value = value;
  return value;
}

// Each tool has its own address. Keep visited panels in memory, without persisting user input.
const entries = [];
for (const name of groups) {
  const group = document.createElement('details');
  group.open = true;
  group.innerHTML = `<summary>${icon('folder')}${name}${icon('down')}</summary>`;
  for (const tool of tools.filter(t => t.group === name)) {
    const link = document.createElement('a');
    link.className = 'nav-item';
    link.href = '#' + tool.id;
    const glyph = strokes[tool.id] ? icon(tool.id) : `<span class="glyph" aria-hidden="true">${tool.icon}</span>`;
    link.innerHTML = glyph + tool.name;
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      showTool(tool, true);
    });
    entries.push({ link, group, tool, terms: [tool.name, tool.group, tool.id, tool.desc].join(' ').toLowerCase() });
    group.append(link);
  }
  nav.append(group);
}
function filterTools() {
  const q = search.value.trim().toLowerCase();
  const words = q.split(/\s+/);
  let total = 0;
  for (const {link, terms} of entries) {
    link.hidden = !words.every(word => terms.includes(word));
    if (!link.hidden) total++;
  }
  for (const group of nav.children) {
    if (q && !group.hasAttribute('data-open')) group.dataset.open = String(group.open);
    group.hidden = !group.querySelector('a:not([hidden])');
    if (q) group.open = !group.hidden;
    else if (group.hasAttribute('data-open')) {
      group.open = group.dataset.open === 'true';
      delete group.dataset.open;
    }
  }
  byId('noMatch').hidden = total !== 0;
  byId('matchCount').textContent = q ? '找到 ' + total + ' 个工具' : '';
  nav.scrollTop = 0;
}
search.oninput = filterTools;
search.onkeydown = e => {
  if (e.isComposing) return;
  const first = nav.querySelector('a:not([hidden])');
  if (e.key === 'Enter') first?.click();
  if (e.key === 'ArrowDown') { e.preventDefault(); first?.focus(); }
  if (e.key === 'Escape' && search.value) {
    e.preventDefault();
    search.value = '';
    filterTools();
  }
};
byId('resetFilter').onclick = () => { search.value = ''; filterTools(); search.focus(); };

function positionNav() {
  if (drawer.open) drawer.close();
  (compact.matches ? drawer : byId('rail')).append(sidebar);
}
positionNav();
compact.addEventListener('change', positionNav);
matchMedia('(max-width: 680px)').addEventListener('change', () => setFocusMode(false));
function openMenu(focusSearch = true) {
  if (compact.matches && !drawer.open) drawer.showModal();
  if (focusSearch) {
    search.focus();
    search.select();
  } else {
    const active = nav.querySelector('[aria-current]');
    (active?.closest('details').open ? active : byId('closeMenu')).focus();
  }
}
byId('menu').onclick = () => openMenu(false);
byId('closeMenu').onclick = () => drawer.close();
drawer.onclick = e => { if (e.target === drawer) drawer.close(); };
document.addEventListener('keydown', e => {
  if (e.isComposing || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape' && root.classList.contains('focus-mode')) setFocusMode(false);
  if (e.key === '/' && !e.target.matches('input, textarea, select, [contenteditable]')) {
    e.preventDefault();
    setFocusMode(false);
    openMenu();
  }
});
function setFocusMode(on) {
  root.classList.toggle('focus-mode', on);
  const btn = main.querySelector('.active .focus-btn');
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(on));
  btn.innerHTML = icon(on ? 'collapse' : 'expand') + (on ? '退出专注' : '专注模式');
}
function showTool(tool, moveFocus) {
  if (drawer.open) drawer.close();
  if (search.value) { search.value = ''; filterTools(); }
  setFocusMode(false);
  nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const {group,link} = entries.find(entry => entry.tool === tool);
  group.open = true;
  link.setAttribute('aria-current','page');
  if (!compact.matches) link.scrollIntoView({block:'nearest'});
  const {id, name, desc} = tool;
  document.title = name + ' · FanTools 编程工具合集';
  byId('toolTitle').textContent = name;
  byId('description').textContent = desc;
  byId('category').innerHTML = icon('folder') + tool.group;
  main.querySelector('.active')?.classList.remove('active');
  let panel = byId('panel-' + id);
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'panel-' + id;
    panel.className = 'tool-panel';
    main.append(panel);
    if (tool.sample) createEditor(panel, tool);
    else panel.innerHTML = tool.html;
    if (id === 'ascii') buildAsciiTable();
    if (id === 'http-status') buildHttpTable();
    if (id === 'cron') cronParse();
    if (id === 'color') colorFromPicker();
  }
  panel.classList.add('active');
  panel.querySelector('.card')?.scrollTo(0, 0);
  if (id === 'timestamp') updateTs();
  if (moveFocus) main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function loadRoute(moveFocus) {
  const id = location.hash.slice(1);
  showTool(tools.find(t => t.id === id) || tools[0], moveFocus);
}
window.addEventListener('hashchange', () => loadRoute(true));
loadRoute(false);
