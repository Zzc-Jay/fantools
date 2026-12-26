function createEditor(panel, tool) {
  const lang = tool.id.split('-')[0];
  const json = lang === 'json';
  const stem = lang + 'Fmt';
  const action = (id, text, glyph, cls = 'plain') =>
    `<button type="button" data-act="${id}" class="${cls}">${icon(glyph)}${text}</button>`;
  const pane = input => {
    const id = stem + (input ? 'In' : 'Out');
    const label = input ? '输入' : '输出';
    return `<div class="box editor ${input ? 'source' : 'result'}">
      <div class="pane-bar">
        <span class="pane-label">${icon(input ? 'edit' : 'output')}${label}</span>
        ${input ? action('example','示例','example') + action('clear','清空','trash')
          : action('copy','复制','copy') + action('download','下载','download')}
      </div>
      <div class="code-body">
        <div class="numbers" aria-hidden="true"></div>
        ${input ? `<textarea id="${id}" spellcheck="false" autocapitalize="off" autocomplete="off"
          aria-label="输入 ${lang.toUpperCase()}" placeholder="在此输入或粘贴 ${lang.toUpperCase()}…" aria-keyshortcuts="Control+Enter Meta+Enter"></textarea>`
          : `<pre id="${id}" tabindex="0" aria-label="${lang.toUpperCase()} 输出" role="region"></pre>`}
      </div>
      <div class="pane-foot">
        <span class="stats"></span>
        ${input ? '<span class="shortcut"><kbd>Ctrl</kbd> + <kbd>Enter</kbd> 格式化</span>' : '<span role="status"></span>'}
      </div>
    </div>`;
  };
  panel.innerHTML = `
    <div class="toolbar">
      ${action('format','格式化','format','btn btn-primary')}
      ${lang === 'sql' ? '' : action('min','压缩','min','btn')}
      ${json ? action('validate','校验','validate','btn') : ''}
      ${lang === 'sql' ? '' : `<label class="indent">${icon('indent')}<span>缩进</span>
        <select aria-label="缩进"><option value="2">2 空格</option><option value="4">4 空格</option><option value="tab">Tab</option></select></label>`}
      ${action('focus','专注模式','expand','plain focus-btn')}
    </div>
    <div class="editors">${pane(true)}${pane(false)}</div>`;
  const button = act => panel.querySelector('[data-act="' + act + '"]');
  const input = byId(stem + 'In');
  const output = byId(stem + 'Out');
  const status = panel.querySelector('[role=status]');
  const select = panel.querySelector('select');
  const example = button('example');
  for (const el of [input, output]) {
    el.onscroll = () => { el.previousElementSibling.scrollTop = el.scrollTop; };
  }
  if (/Mac|iPhone|iPad/.test(navigator.platform)) panel.querySelector('kbd').textContent = '⌘';

  function stats(el, text) {
    let lines = 1;
    for (let i=0; i<text.length; i++) if (text[i] === '\n') lines++;
    const numbers = el.previousElementSibling;
    const count = Math.min(lines, 10000);
    numbers.hidden = lines > count;
    if (!numbers.hidden && numbers.dataset.lines !== String(count)) {
      numbers.dataset.lines = count;
      numbers.textContent = Array.from({length:count}, (_,i) => i+1).join('\n');
    }
    el.closest('.editor').querySelector('.stats').textContent =
      lines + ' 行 · ' + text.length.toLocaleString('zh-CN') + ' 字符';
  }
  function result(text, message = '', error = false) {
    if (text && json && text.length < 100000) highlightJson(output, text);
    else output.textContent = text;
    output.scrollTop = output.scrollLeft = 0;
    stats(output, text);
    input.setAttribute('aria-invalid', String(error));
    status.className = error ? 'error' : 'success';
    status.innerHTML = message && !error ? icon('check') : '';
    status.append(message);
    button('copy').disabled = button('download').disabled = !text;
  }
  function edited() {
    stats(input, input.value);
    example.disabled = Boolean(input.value && input.value !== tool.sample);
    example.title = example.disabled ? '先清空输入，再载入示例' : '载入示例';
    result('');
  }
  function run(mode) {
    const text = input.value;
    if (!text.trim()) {
      input.focus();
      result('', '请先输入 ' + lang.toUpperCase(), true);
      return;
    }
    const indent = select?.value === 'tab' ? '\t' : ' '.repeat(Number(select?.value));
    try {
      const formatted = formatCode(lang, text, mode === 'min', indent);
      if (mode === 'validate') {
        result(output.textContent || formatted, '校验通过');
        toast('JSON 格式正确');
      } else result(formatted, mode === 'min' ? '已压缩' : '已格式化');
    } catch (e) {
      const msg = e instanceof SyntaxError ? jsonError(text, e) : e.message;
      result('', msg, true);
      toast(msg);
    }
  }
  let selectSample = false;
  function loadExample() {
    input.value = tool.sample;
    selectSample = true;
    edited();
    run('format');
  }
  input.onfocus = () => {
    if (selectSample) {
      selectSample = false;
      input.select();
      requestAnimationFrame(() => {
        if (input === document.activeElement && input.value === tool.sample) input.select();
      });
    }
  };
  input.oninput = () => { selectSample = false; edited(); };
  input.onkeydown = e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      run('format');
    }
  };
  for (const mode of ['format','min','validate']) {
    if (button(mode)) button(mode).onclick = () => run(mode);
  }
  if (select) select.onchange = () => { if (input.value.trim()) run('format'); };
  example.onclick = loadExample;
  button('clear').onclick = () => {
    input.value = '';
    selectSample = false;
    edited();
    input.focus();
  };
  button('copy').onclick = () => copyText(output.textContent);
  button('download').onclick = () => {
    const file = new Blob([output.textContent], {type:'text/plain;charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = 'fantools.' + lang;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  button('focus').onclick = () => setFocusMode(!root.classList.contains('focus-mode'));
  loadExample();
}

// Validate first, then only change whitespace. Preserve big integers, duplicate
// keys, key order, numeric notation and the original escape sequences.
function formatJson(text, min, indent) {
  JSON.parse(text);
  const tokens = text.match(/"(?:\\.|[^"\\])*"|[{}\[\],:]|[^\s{}\[\],:"]+/g);
  if (min) return tokens.join('');
  let depth = 0, out = '';
  const newline = () => '\n' + indent.repeat(depth);
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '[' || t === '{') {
      out += t;
      if (tokens[i+1] === ']' || tokens[i+1] === '}') out += tokens[++i];
      else {
        if (++depth > 256) throw Error('嵌套层级过深，无法展开');
        out += newline();
      }
    } else if (t === ']' || t === '}') {
      depth--;
      out += newline() + t;
    } else if (t === ',') out += t + newline();
    else out += t === ':' ? ': ' : t;
    if (out.length > 12000000) throw Error('展开后的文本过大，请分段处理');
  }
  return out;
}

function highlightJson(el, text) {
  const tokens = /"(?:\\.|[^"\\])*"|[-\d][\d.eE+-]*|true|false|null/g;
  const nodes = document.createDocumentFragment();
  let start = 0;
  for (const match of text.matchAll(tokens)) {
    const word = match[0];
    nodes.append(text.slice(start, match.index));
    start = match.index + word.length;
    const span = document.createElement('span');
    span.className = word[0] === '"' ? (text[start] === ':' ? 'prop' : 'str')
      : /[a-z]/.test(word[0]) ? 'bool' : 'num';
    span.textContent = word;
    nodes.append(span);
  }
  nodes.append(text.slice(start));
  el.replaceChildren(nodes);
}

function jsonError(text, error) {
  const position = error.message.match(/position (\d+)/);
  const before = text.slice(0, position ? +position[1] : text.length);
  const line = error.message.match(/line (\d+) column (\d+)/);
  if (!line && !position && !/end of JSON/i.test(error.message)) return 'JSON 格式有误，请检查引号和标点';
  return 'JSON 格式有误，第 ' + (line?.[1] || before.split('\n').length) + ' 行，第 '
    + (line?.[2] || before.length - before.lastIndexOf('\n')) + ' 列';
}

function formatCode(lang, text, min, indent) {
  if (lang === 'json') return formatJson(text, min, indent);
  if (lang === 'sql') {
    const keywords = /\b(?:SELECT|FROM|WHERE|AND|OR|ORDER BY|GROUP BY|HAVING|LIMIT|OFFSET|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM|(?:LEFT |RIGHT |INNER |OUTER )?JOIN|ON|UNION|CREATE TABLE|ALTER TABLE|DROP TABLE|CASE|WHEN|THEN|ELSE|END)\b/gi;
    return text.split(/('(?:''|[^'])*'|"(?:""|[^"])*"|--[^\n]*\n?|\/\*[\s\S]*?\*\/)/g)
      .map((s,i) => i%2 ? s : s.replace(/\s+/g, ' ').replace(keywords, k => '\n' + k.toUpperCase()))
      .join('').trim();
  }
  let depth = 0, result = '';
  if (lang === 'css') {
    const pieces = text.match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|[{};]|[^"'{};\/]+|./g);
    let line = '';
    const flush = () => {
      if (line.trim()) result += (min ? '' : indent.repeat(depth)) + line.trim() + (min ? '' : '\n');
      line = '';
    };
    for (const part of pieces) {
      if (part === '{') { line = line.trim() + (min ? '{' : ' {'); flush(); depth++; }
      else if (part === '}') {
        flush();
        if (--depth < 0) throw Error('请检查 CSS 花括号是否成对');
        line = '}'; flush();
      } else { line += part; if (part === ';') flush(); }
    }
    if (depth) throw Error('请检查 CSS 花括号是否成对');
    flush();
    return result.trim();
  }
  if (min) return text.replace(/>\s+</g, '><').trim();
  const tags = text.trim().split(/(?<=>)\s*(?=<)/);
  for (const part of tags) {
    if (/^<\//.test(part)) depth = Math.max(0,depth-1);
    result += indent.repeat(depth) + part + '\n';
    const empty = lang === 'html' && /^<(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)\b/i.test(part);
    if (!empty && /^<[\w:][^>]*>$/.test(part) && !/\/>$/.test(part)) depth++;
    if (depth > 256 || result.length > 12000000) throw Error('展开后的文本过大，请分段处理');
  }
  return result.trim();
}
