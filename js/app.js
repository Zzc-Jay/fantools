// ==================== UTILS ====================
function debounce(fn, ms) {
  let timer;
  return function(...args) { clearTimeout(timer); timer = setTimeout(() => fn.apply(this, args), ms); };
}

// ==================== MARKDOWN ====================
function mdPreview() {
  const src = document.getElementById('mdIn').value;
  const lines = src.split('\n');
  let html = '', inCodeBlock = false, codeContent = '';
  let inUl = false, inOl = false, inTable = false, tableHtml = '';

  function closeLists() {
    let s = '';
    if (inUl) { s += '</ul>'; inUl = false; }
    if (inOl) { s += '</ol>'; inOl = false; }
    return s;
  }
  function closeTable() {
    if (!inTable) return '';
    inTable = false;
    const t = tableHtml + '</tbody></table>';
    tableHtml = '';
    return t;
  }
  function inline(text) {
    function decorate(value) {
      return escHtml(value)
        .replace(/\x60([^\x60]+)\x60/g, '<code class="md-inline-code">$1</code>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/~~(.+?)~~/g, '<del>$1</del>');
    }
    let result = '', from = 0;
    for (const match of text.matchAll(/(!?)\[([^\]]*)\]\(([^)]+)\)/g)) {
      const [raw, image, label, href] = match;
      result += decorate(text.slice(from, match.index));
      from = match.index + raw.length;
      let target;
      try { target = new URL(href, location.href); } catch {}
      if (!target || !['http:', 'https:'].includes(target.protocol)) {
        result += escHtml(raw);
        continue;
      }
      const el = document.createElement(image ? 'img' : 'a');
      if (image) {
        el.alt = label;
        el.referrerPolicy = 'no-referrer';
        el.src = target.href;
      } else {
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
        el.href = target.href;
        el.textContent = label || href;
      }
      result += el.outerHTML;
    }
    return result + decorate(text.slice(from));
  }
  function parseTableRow(line, tag) {
    const cells = line.replace(/^\||\|$/g, '').split('|').map(function(c) { return c.trim(); });
    return '<tr>' + cells.map(function(c) { return '<' + tag + '>' + inline(c) + '</' + tag + '>'; }).join('') + '</tr>';
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        html += closeLists() + closeTable();
        html += '<pre class="md-code"><code>' + codeContent.replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</code></pre>';
        inCodeBlock = false; codeContent = '';
      } else {
        html += closeLists() + closeTable();
        inCodeBlock = true; codeContent = '';
      }
      continue;
    }
    if (inCodeBlock) { codeContent += (codeContent ? '\n' : '') + line; continue; }
    if (line.trim() === '') { html += closeLists() + closeTable(); html += '<br>'; continue; }

    // Headings
    const hMatch = line.match(/^#{1,6}\s/);
    if (hMatch) {
      html += closeLists() + closeTable();
      const level = hMatch[0].trim().length;
      html += '<h' + level + ' class="md-heading">' + inline(line.replace(/^#+\s/, '')) + '</h' + level + '>';
      continue;
    }

    // Blockquote
    if (line.match(/^>\s/)) {
      html += closeLists() + closeTable();
      html += '<blockquote class="md-blockquote">' + inline(line.replace(/^>\s?/, '')) + '</blockquote>';
      continue;
    }

    // HR (---, ***, ___)
    if (line.match(/^(-{3,}|\*{3,}|_{3,})$/)) {
      html += closeLists() + closeTable();
      html += '<hr class="md-hr">';
      continue;
    }

    // Table (| col1 | col2 |)
    if (line.match(/^\|.+\|$/)) {
      html += closeLists();
      if (!inTable) {
        inTable = true;
        tableHtml = '<table class="md-table"><thead>';
        tableHtml += parseTableRow(line, 'th') + '</thead><tbody>';
        i++; // skip alignment row
        continue;
      }
      tableHtml += parseTableRow(line, 'td');
      continue;
    }

    // Checkbox: - [ ] or * [x] or + [ ]
    const cbMatch = line.match(/^[-*+]\s\[([ xX])\]\s(.*)/);
    if (cbMatch) {
      if (!inUl) { html += closeLists(); html += '<ul class="md-ul">'; inUl = true; }
      const checked = cbMatch[1].toLowerCase() === 'x';
      html += '<li><span class="md-check' + (checked ? ' checked' : '') + '">' + (checked ? '&#10003;' : '') + '</span>' + inline(cbMatch[2]) + '</li>';
      continue;
    }

    // Unordered list: - or * or +
    if (line.match(/^[-*+]\s/)) {
      if (!inUl) { html += closeLists(); html += '<ul class="md-ul">'; inUl = true; }
      html += '<li>' + inline(line.replace(/^[-*+]\s/, '')) + '</li>';
      continue;
    }

    // Ordered list
    if (line.match(/^\d+\.\s/)) {
      if (!inOl) { html += closeLists(); html += '<ol class="md-ol">'; inOl = true; }
      html += '<li>' + inline(line.replace(/^\d+\.\s/, '')) + '</li>';
      continue;
    }

    html += closeLists() + closeTable();
    html += '<p class="md-p">' + inline(line) + '</p>';
  }
  html += closeLists() + closeTable();
  if (inCodeBlock) {
    html += '<pre class="md-code"><code>' + codeContent.replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</code></pre>';
  }
  document.getElementById('mdOut').innerHTML = html;
}

// ==================== ASCII ====================
function asciiFromChar() { const c=document.getElementById('asciiChar').value; if(!c)return; const code=c.charCodeAt(0); document.getElementById('asciiDec').value=code; document.getElementById('asciiHex').value=code.toString(16).toUpperCase(); document.getElementById('asciiBin').value=code.toString(2).padStart(8,'0'); }
function asciiFromDec() { const v=parseInt(document.getElementById('asciiDec').value); if(isNaN(v))return; document.getElementById('asciiChar').value=String.fromCharCode(v); document.getElementById('asciiHex').value=v.toString(16).toUpperCase(); document.getElementById('asciiBin').value=v.toString(2).padStart(8,'0'); }
function asciiFromHex() { const v=parseInt(document.getElementById('asciiHex').value,16); if(isNaN(v))return; document.getElementById('asciiChar').value=String.fromCharCode(v); document.getElementById('asciiDec').value=v; document.getElementById('asciiBin').value=v.toString(2).padStart(8,'0'); }
function asciiFromBin() { const v=parseInt(document.getElementById('asciiBin').value,2); if(isNaN(v))return; document.getElementById('asciiChar').value=String.fromCharCode(v); document.getElementById('asciiDec').value=v; document.getElementById('asciiHex').value=v.toString(16).toUpperCase(); }
function buildAsciiTable() {
  const t=document.getElementById('asciiTable');
  if(t.innerHTML) return;
  let html='<thead><tr><th>DEC</th><th>HEX</th><th>字符</th><th>说明</th></tr></thead><tbody>';
  const names=['NUL','SOH','STX','ETX','EOT','ENQ','ACK','BEL','BS','TAB','LF','VT','FF','CR','SO','SI','DLE','DC1','DC2','DC3','DC4','NAK','SYN','ETB','CAN','EM','SUB','ESC','FS','GS','RS','US','SPACE'];
  for(let i=0;i<128;i++){
    const ch = i<32?names[i]:i===32?'SPACE':i===127?'DEL':String.fromCharCode(i);
    const desc = i<32?'控制字符':i===32?'空格':i===127?'删除':i>=48&&i<=57?'数字':i>=65&&i<=90?'大写字母':i>=97&&i<=122?'小写字母':'符号';
    html+=`<tr><td>${i}</td><td>${i.toString(16).toUpperCase().padStart(2,'0')}</td><td>${ch}</td><td>${desc}</td></tr>`;
  }
  t.innerHTML=html+'</tbody>';
}

// ==================== BASE64 ====================
function b64Encode() { try { const bytes = new TextEncoder().encode(document.getElementById('b64Plain').value); document.getElementById('b64Encoded').value = btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')); } catch(e) { document.getElementById('b64Encoded').value='编码错误: '+e.message; } }
function b64Decode() { try { const bytes = Uint8Array.from(atob(document.getElementById('b64Encoded').value.trim()), c => c.charCodeAt(0)); document.getElementById('b64Plain').value = new TextDecoder().decode(bytes); } catch(e) { document.getElementById('b64Plain').value='解码错误: '+e.message; } }

// ==================== URL ENCODE ====================
function urlEncode() { document.getElementById('urlEncoded').value = encodeURIComponent(document.getElementById('urlPlain').value); }
function urlDecode() { try { document.getElementById('urlPlain').value = decodeURIComponent(document.getElementById('urlEncoded').value); } catch(e) { document.getElementById('urlPlain').value='解码错误'; } }

// ==================== HTML ENTITY ====================
function hteEncode() { const d=document.createElement('div'); d.textContent=document.getElementById('htePlain').value; document.getElementById('hteEncoded').value=d.innerHTML; }
function hteDecode() { const d=document.createElement('textarea'); d.innerHTML=document.getElementById('hteEncoded').value.replaceAll('<','&lt;'); document.getElementById('htePlain').value=d.value; }

// ==================== UNICODE ====================
function uniEncode() { document.getElementById('uniEncoded').value=[...document.getElementById('uniPlain').value].map(c=>{const cp=c.codePointAt(0);return cp>0xFFFF?'\\u{'+cp.toString(16).toUpperCase()+'}':'\\u'+cp.toString(16).padStart(4,'0');}).join(''); }
function uniDecode() { try { document.getElementById('uniPlain').value=document.getElementById('uniEncoded').value.replace(/\\u\{([0-9a-fA-F]+)\}/g,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/\\u([0-9a-fA-F]{4})/g,(_,h)=>String.fromCharCode(parseInt(h,16))); } catch(e) { document.getElementById('uniPlain').value='解码错误'; } }

// ==================== JWT ====================
function jwtParse() {
  const parts = byId('jwtIn').value.trim().split('.');
  const parse = part => {
    if (!part) return '';
    const raw = atob(part.replace(/-/g,'+').replace(/_/g,'/'));
    const decoded = new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0)));
    return JSON.stringify(JSON.parse(decoded), null, 2);
  };
  byId('jwtHeader').textContent = '';
  byId('jwtPayload').textContent = '';
  try {
    byId('jwtHeader').textContent = parse(parts[0]);
    byId('jwtPayload').textContent = parse(parts[1]);
  } catch { byId('jwtPayload').textContent = '解析失败，请检查 JWT 格式'; }
}

// ==================== HASH ====================
let hashSeq = 0;
async function hashCalc() {
  const text = document.getElementById('hashIn').value;
  const buf = new TextEncoder().encode(text);
  async function digest(algo) { const h = await crypto.subtle.digest(algo, buf); return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join(''); }
  // The legacy helper accepts a byte string. Use the same UTF-8 bytes as Web Crypto.
  let binary = '';
  for (let i=0; i<buf.length; i+=8192) binary += String.fromCharCode(...buf.subarray(i,i+8192));
  document.getElementById('hashMd5').textContent = md5(binary);
  const seq = ++hashSeq;
  const sha1 = await digest('SHA-1');
  if(seq !== hashSeq) return;
  document.getElementById('hashSha1').textContent = sha1;
  const sha256 = await digest('SHA-256');
  if(seq !== hashSeq) return;
  document.getElementById('hashSha256').textContent = sha256;
  const sha512 = await digest('SHA-512');
  if(seq !== hashSeq) return;
  document.getElementById('hashSha512').textContent = sha512;
}
const debounceHash = debounce(hashCalc, 200);
const md5 = (function() {
  function md5(string) {
  var md5cycle = function(x, k) {
    var a = x[0], b = x[1], c = x[2], d = x[3];
    a = ff(a, b, c, d, k[0], 7, -680876936); d = ff(d, a, b, c, k[1], 12, -389564586);
    c = ff(c, d, a, b, k[2], 17, 606105819); b = ff(b, c, d, a, k[3], 22, -1044525330);
    a = ff(a, b, c, d, k[4], 7, -176418897); d = ff(d, a, b, c, k[5], 12, 1200080426);
    c = ff(c, d, a, b, k[6], 17, -1473231341); b = ff(b, c, d, a, k[7], 22, -45705983);
    a = ff(a, b, c, d, k[8], 7, 1770035416); d = ff(d, a, b, c, k[9], 12, -1958414417);
    c = ff(c, d, a, b, k[10], 17, -42063); b = ff(b, c, d, a, k[11], 22, -1990404162);
    a = ff(a, b, c, d, k[12], 7, 1804603682); d = ff(d, a, b, c, k[13], 12, -40341101);
    c = ff(c, d, a, b, k[14], 17, -1502002290); b = ff(b, c, d, a, k[15], 22, 1236535329);
    a = gg(a, b, c, d, k[1], 5, -165796510); d = gg(d, a, b, c, k[6], 9, -1069501632);
    c = gg(c, d, a, b, k[11], 14, 643717713); b = gg(b, c, d, a, k[0], 20, -373897302);
    a = gg(a, b, c, d, k[5], 5, -701558691); d = gg(d, a, b, c, k[10], 9, 38016083);
    c = gg(c, d, a, b, k[15], 14, -660478335); b = gg(b, c, d, a, k[4], 20, -405537848);
    a = gg(a, b, c, d, k[9], 5, 568446438); d = gg(d, a, b, c, k[14], 9, -1019803690);
    c = gg(c, d, a, b, k[3], 14, -187363961); b = gg(b, c, d, a, k[8], 20, 1163531501);
    a = gg(a, b, c, d, k[13], 5, -1444681467); d = gg(d, a, b, c, k[2], 9, -51403784);
    c = gg(c, d, a, b, k[7], 14, 1735328473); b = gg(b, c, d, a, k[12], 20, -1926607734);
    a = hh(a, b, c, d, k[5], 4, -378558); d = hh(d, a, b, c, k[8], 11, -2022574463);
    c = hh(c, d, a, b, k[11], 16, 1839030562); b = hh(b, c, d, a, k[14], 23, -35309556);
    a = hh(a, b, c, d, k[1], 4, -1530992060); d = hh(d, a, b, c, k[4], 11, 1272893353);
    c = hh(c, d, a, b, k[7], 16, -155497632); b = hh(b, c, d, a, k[10], 23, -1094730640);
    a = hh(a, b, c, d, k[13], 4, 681279174); d = hh(d, a, b, c, k[0], 11, -358537222);
    c = hh(c, d, a, b, k[3], 16, -722521979); b = hh(b, c, d, a, k[6], 23, 76029189);
    a = hh(a, b, c, d, k[9], 4, -640364487); d = hh(d, a, b, c, k[12], 11, -421815835);
    c = hh(c, d, a, b, k[15], 16, 530742520); b = hh(b, c, d, a, k[2], 23, -995338651);
    a = ii(a, b, c, d, k[0], 6, -198630844); d = ii(d, a, b, c, k[7], 10, 1126891415);
    c = ii(c, d, a, b, k[14], 15, -1416354905); b = ii(b, c, d, a, k[5], 21, -57434055);
    a = ii(a, b, c, d, k[12], 6, 1700485571); d = ii(d, a, b, c, k[3], 10, -1894986606);
    c = ii(c, d, a, b, k[10], 15, -1051523); b = ii(b, c, d, a, k[1], 21, -2054922799);
    a = ii(a, b, c, d, k[8], 6, 1873313359); d = ii(d, a, b, c, k[15], 10, -30611744);
    c = ii(c, d, a, b, k[6], 15, -1560198380); b = ii(b, c, d, a, k[13], 21, 1309151649);
    a = ii(a, b, c, d, k[4], 6, -145523070); d = ii(d, a, b, c, k[11], 10, -1120210379);
    c = ii(c, d, a, b, k[2], 15, 718787259); b = ii(b, c, d, a, k[9], 21, -343485551);
    x[0] = add32(a, x[0]); x[1] = add32(b, x[1]); x[2] = add32(c, x[2]); x[3] = add32(d, x[3]);
  }
  function cmn(q, a, b, x, s, t) { a = add32(add32(a, q), add32(x, t)); return add32((a << s) | (a >>> (32 - s)), b); }
  function ff(a, b, c, d, x, s, t) { return cmn((b & c) | ((~b) & d), a, b, x, s, t); }
  function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & (~d)), a, b, x, s, t); }
  function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
  function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | (~d)), a, b, x, s, t); }
  function md5blk(s) {
    var md5blks = [], i;
    for (i = 0; i < 64; i += 4) { md5blks[i >> 2] = s.charCodeAt(i) + (s.charCodeAt(i+1) << 8) + (s.charCodeAt(i+2) << 16) + (s.charCodeAt(i+3) << 24); }
    return md5blks;
  }
  function add32(a, b) { return (a + b) & 0xFFFFFFFF; }
  var n = string.length, state = [1732584193, -271733879, -1732584194, 271733878], i;
  for (i = 64; i <= n; i += 64) { md5cycle(state, md5blk(string.substring(i - 64, i))); }
  string = string.substring(i - 64);
  var tail = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
  for (i = 0; i < string.length; i++) { tail[i >> 2] |= string.charCodeAt(i) << ((i % 4) << 3); }
  tail[i >> 2] |= 0x80 << ((i % 4) << 3);
  if (i > 55) { md5cycle(state, tail); tail = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]; }
  tail[14] = n * 8;
  md5cycle(state, tail);
  var hex = '0123456789abcdef', s = '';
  for (i = 0; i < 4; i++) { for (var j = 0; j < 4; j++) { s += hex.charAt((state[i] >> (j*8+4)) & 0x0F) + hex.charAt((state[i] >> (j*8)) & 0x0F); } }
  return s;
}
return md5;
})();

// ==================== REGEX ====================
function regexTest() {
  const pattern = document.getElementById('regexPattern').value;
  const flags = document.getElementById('regexFlags').value;
  const text = document.getElementById('regexText').value;
  if(!pattern || !text) { document.getElementById('regexResult').innerHTML=''; document.getElementById('regexMatches').textContent=''; return; }
  try {
    const re = new RegExp(pattern, flags);
    let result = '', matches = [], m, lastIdx = 0, count = 0;
    if(flags.includes('g')) {
      while((m = re.exec(text)) !== null) {
        result += escHtml(text.slice(lastIdx, m.index));
        result += '<span class="regex-match">'+escHtml(m[0])+'</span>';
        lastIdx = m.index + m[0].length;
        matches.push(`匹配 ${++count}: "${m[0]}" (位置 ${m.index}${m.length>1?' 分组: '+m.slice(1).map((g,i)=>`$${i+1}="${g}"`).join(', '):''})`);
        if (!m[0].length) re.lastIndex += (re.unicode || re.unicodeSets) && text.codePointAt(re.lastIndex) > 0xffff ? 2 : 1;
      }
      result += escHtml(text.slice(lastIdx));
    } else {
      m = re.exec(text);
      if(m) {
        result = escHtml(text.slice(0,m.index))+'<span class="regex-match">'+escHtml(m[0])+'</span>'+escHtml(text.slice(m.index+m[0].length));
        matches.push(`匹配: "${m[0]}" (位置 ${m.index}${m.length>1?' 分组: '+m.slice(1).map((g,i)=>`$${i+1}="${g}"`).join(', '):''})`);
      } else { result = escHtml(text); }
    }
    document.getElementById('regexResult').innerHTML = result;
    document.getElementById('regexMatches').textContent = matches.length ? matches.join('\n') : '无匹配';
  } catch(e) { document.getElementById('regexResult').textContent = '正则错误: '+e.message; document.getElementById('regexMatches').textContent=''; }
}
function escHtml(s) { const d=document.createElement('div'); d.textContent=s; return d.innerHTML; }

// ==================== DIFF ====================
function textDiff() {
  const a = document.getElementById('diffA').value.split('\n');
  const b = document.getElementById('diffB').value.split('\n');
  let html = '';
  const max = Math.max(a.length, b.length);
  for(let i=0;i<max;i++) {
    if(i>=a.length) html += `<div class="diff-line diff-add">+ ${escHtml(b[i])}</div>`;
    else if(i>=b.length) html += `<div class="diff-line diff-del">- ${escHtml(a[i])}</div>`;
    else if(a[i]!==b[i]) { html += `<div class="diff-line diff-del">- ${escHtml(a[i])}</div><div class="diff-line diff-add">+ ${escHtml(b[i])}</div>`; }
    else html += `<div class="diff-line">  ${escHtml(a[i])}</div>`;
  }
  document.getElementById('diffOut').innerHTML = html || '<div class="diff-line">  两段文本完全相同</div>';
}

// ==================== CASE CONVERT ====================
function caseConvert() {
  const v = document.getElementById('caseIn').value;
  const words = v.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_\-]+/g,' ').replace(/\s+/g,' ').trim().toLowerCase().split(' ');
  if(!words[0]) { ['caseCamel','casePascal','caseSnake','caseUpper','caseKebab','caseUpperAll'].forEach(id=>document.getElementById(id).textContent=''); return; }
  document.getElementById('caseCamel').textContent = words[0]+words.slice(1).map(w=>w[0].toUpperCase()+w.slice(1)).join('');
  document.getElementById('casePascal').textContent = words.map(w=>w[0].toUpperCase()+w.slice(1)).join('');
  document.getElementById('caseSnake').textContent = words.join('_');
  document.getElementById('caseUpper').textContent = words.join('_').toUpperCase();
  document.getElementById('caseKebab').textContent = words.join('-');
  document.getElementById('caseUpperAll').textContent = v.toUpperCase();
}

// ==================== TEXT TOOLS ====================
function textStats() {
  const v = document.getElementById('ttIn').value;
  document.getElementById('ttChars').textContent = '字符: '+v.length;
  document.getElementById('ttWords').textContent = '词数: '+(v.trim()?v.trim().split(/\s+/).length:0);
  document.getElementById('ttLines').textContent = '行数: '+(v?v.split('\n').length:0);
  document.getElementById('ttBytes').textContent = '字节: '+new Blob([v]).size;
}
function ttSort(){ const el=document.getElementById('ttIn'); el.value=el.value.split('\n').sort().join('\n'); textStats(); }
function ttDedup(){ const el=document.getElementById('ttIn'); el.value=[...new Set(el.value.split('\n'))].join('\n'); textStats(); }
function ttReverse(){ const el=document.getElementById('ttIn'); el.value=el.value.split('\n').reverse().join('\n'); textStats(); }
function ttTrim(){ const el=document.getElementById('ttIn'); el.value=el.value.split('\n').filter(l=>l.trim()).join('\n'); textStats(); }
function ttShuffle(){ const el=document.getElementById('ttIn'); const a=el.value.split('\n'); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} el.value=a.join('\n'); textStats(); }
function ttAddLineNo(){ const el=document.getElementById('ttIn'); el.value=el.value.split('\n').map((l,i)=>(i+1)+'. '+l).join('\n'); textStats(); }

// ==================== STROKE SORT ====================
const _compoundSurnames = [
  "欧阳","太史","端木","上官","司马","东方","独孤","南宫","万俟","闻人","夏侯","诸葛","尉迟","公羊","赫连","澹台","皇甫","宗政","濮阳","公冶","太叔","申屠","公孙","慕容","仲孙","钟离","长孙","宇文","司徒","鲜于","司空","闾丘","子车","亓官","司寇","巫马","公西","颛孙","壤驷","公良","漆雕","乐正","宰父","谷梁","拓跋","夹谷","轩辕","令狐","段干","百里","呼延","东郭","南门","羊舌","微生","公户","公玉","公仪","梁丘","公仲","公上","公门","公山","公坚","左丘","公伯","西门","公祖","第五","公乘","贯丘","公皙","南荣","东里","东宫","仲长","子书","子桑","即墨","达奚","褚师"
].sort((a,b)=>b.length-a.length);
const _strokeCollator = new Intl.Collator("zh-Hans-u-co-stroke", {usage:"sort", sensitivity:"variant"});
const _pinyinCollator = new Intl.Collator("zh-Hans-u-co-pinyin", {usage:"sort", sensitivity:"variant"});

function _splitName(full) {
  full = full.trim();
  const cs = _compoundSurnames.find(s => full.startsWith(s));
  if(cs) return {surname: cs, given: full.slice(cs.length)};
  return {surname: full.charAt(0), given: full.slice(1)};
}
function _cmpByStroke(a, b) {
  const len = Math.min(a.length, b.length);
  for(let i=0;i<len;i++) {
    const c = _strokeCollator.compare(a[i], b[i]);
    if(c !== 0) return c;
    const p = _pinyinCollator.compare(a[i], b[i]);
    if(p !== 0) return p;
  }
  return a.length - b.length;
}
function _compareNames(a, b) {
  const A = _splitName(a), B = _splitName(b);
  let c = _cmpByStroke(A.surname, B.surname);
  if(c !== 0) return c;
  if(A.given.length !== B.given.length) {
    const firstCmp = _cmpByStroke(A.given.charAt(0), B.given.charAt(0));
    if(firstCmp !== 0) return firstCmp;
    return A.given.length - B.given.length;
  }
  c = _cmpByStroke(A.given, B.given);
  if(c !== 0) return c;
  return a.localeCompare(b, "zh-Hans");
}
function strokeSort() {
  const text = document.getElementById('strokeIn').value;
  if(!text.trim()) { document.getElementById('strokeOut').textContent=''; return; }
  const arr = [...new Set(text.split(/[\n\r,，、;；\s]+/).map(s=>s.trim()).filter(Boolean))];
  arr.sort(_compareNames);
  document.getElementById('strokeOut').textContent = arr.join('、');
}

// ==================== CSV/JSON ====================
function parseCsvLine(line) {
  const cells = [];
  let cell = '', inQuote = false;
  for(let i = 0; i < line.length; i++) {
    const ch = line[i];
    if(inQuote) {
      if(ch === '"') { if(line[i+1] === '"') { cell += '"'; i++; } else inQuote = false; }
      else cell += ch;
    } else {
      if(ch === '"') inQuote = true;
      else if(ch === ',') { cells.push(cell.trim()); cell = ''; }
      else cell += ch;
    }
  }
  cells.push(cell.trim());
  return cells;
}
function escapeCsvCell(v) {
  const s = String(v ?? '');
  return /[,"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function csvToJson() {
  const csv = document.getElementById('csvData').value.trim();
  const lines = csv.split('\n').filter(l=>l.trim()).map(parseCsvLine);
  if(lines.length<2){ document.getElementById('csvJson').value='[]'; return; }
  const headers = lines[0];
  const result = lines.slice(1).map(row => {
    const obj = {};
    headers.forEach((h,i)=>obj[h]=row[i]||'');
    return obj;
  });
  document.getElementById('csvJson').value = JSON.stringify(result, null, 2);
}
function jsonToCsv() {
  try {
    const arr = JSON.parse(document.getElementById('csvJson').value);
    if(!Array.isArray(arr)||!arr.length){ document.getElementById('csvData').value=''; return; }
    const headers = Object.keys(arr[0]);
    const lines = [headers.map(escapeCsvCell).join(','), ...arr.map(obj=>headers.map(h=>escapeCsvCell(obj[h]??'')).join(','))];
    document.getElementById('csvData').value = lines.join('\n');
  } catch(e) { document.getElementById('csvData').value='JSON 解析错误: '+e.message; }
}

// ==================== UUID/ULID ====================
function genUuid() {
  const count = boundedNumber('uuidCount');
  const out = [];
  for(let i=0;i<count;i++) {
    out.push(crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:r&3|8).toString(16)}));
  }
  document.getElementById('uuidOut').textContent = out.join('\n');
}
function genUlid() {
  const count = boundedNumber('uuidCount');
  const CHARS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const out = [];
  for(let i=0;i<count;i++) {
    let t = Date.now(), s = '';
    for(let j=9;j>=0;j--) { s = CHARS[t%32]+s; t = Math.floor(t/32); }
    for(let j=0;j<16;j++) s += CHARS[Math.floor(Math.random()*32)];
    out.push(s);
  }
  document.getElementById('uuidOut').textContent = out.join('\n');
}

// ==================== PASSWORD ====================
function genPwd() {
  const len = boundedNumber('pwdLen');
  const count = boundedNumber('pwdCount');
  let chars = '';
  if(document.getElementById('pwdUpper').checked) chars+='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if(document.getElementById('pwdLower').checked) chars+='abcdefghijklmnopqrstuvwxyz';
  if(document.getElementById('pwdDigit').checked) chars+='0123456789';
  if(document.getElementById('pwdSymbol').checked) chars+='!@#$%^&*()_+-=[]{}|;:,.<>?';
  if(!chars) { toast('请至少勾选一种字符'); return; }
  const out = [];
  for(let i=0;i<count;i++){
    let pwd='';
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    for(let j=0;j<len;j++) pwd+=chars[arr[j]%chars.length];
    out.push(pwd);
  }
  document.getElementById('pwdOut').textContent = out.join('\n');
}

// ==================== LOREM ====================
function genLorem() {
  const count = boundedNumber('loremCount');
  const paras = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    "Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.",
    "Praesent dapibus, neque id cursus faucibus, tortor neque egestas augue, eu vulputate magna eros eu erat. Aliquam erat volutpat. Nam dui mi, tincidunt quis, accumsan porttitor, facilisis luctus, metus.",
    "Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Vestibulum tortor quam, feugiat vitae, ultricies eget, tempor sit amet, ante. Donec eu libero sit amet quam egestas semper.",
  ];
  const out = [];
  for(let i=0;i<count;i++) out.push(paras[i%paras.length]);
  document.getElementById('loremOut').textContent = out.join('\n\n');
}

// ==================== COLOR ====================
function colorFromPicker() {
  const hex = document.getElementById('colorPicker').value;
  document.getElementById('colorHex').value = hex;
  const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  document.getElementById('colorRgb').value = `${r}, ${g}, ${b}`;
  document.getElementById('colorHsl').value = rgbToHsl(r,g,b);
}
function colorFromHex() {
  let hex = document.getElementById('colorHex').value.trim();
  if(!hex.startsWith('#')) hex='#'+hex;
  if(hex.length===4) hex='#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];
  if(!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
  document.getElementById('colorPicker').value = hex;
  const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  document.getElementById('colorRgb').value = `${r}, ${g}, ${b}`;
  document.getElementById('colorHsl').value = rgbToHsl(r,g,b);
}
function colorFromRgb() {
  const parts = document.getElementById('colorRgb').value.split(',').map(s=>parseInt(s.trim()));
  if(parts.length!==3||parts.some(isNaN)) return;
  const [r,g,b] = parts;
  const hex = '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
  document.getElementById('colorHex').value = hex;
  document.getElementById('colorPicker').value = hex;
  document.getElementById('colorHsl').value = rgbToHsl(r,g,b);
}
function colorFromHsl() {
  const parts = document.getElementById('colorHsl').value.replace(/%/g,'').split(',').map(s=>parseFloat(s.trim()));
  if(parts.length!==3||parts.some(isNaN)) return;
  const [h,s,l] = [parts[0],parts[1]/100,parts[2]/100];
  const a=s*Math.min(l,1-l); const f=n=>{const k=(n+h/30)%12;return l-a*Math.max(Math.min(k-3,9-k,1),-1);};
  const r=Math.round(f(0)*255), g=Math.round(f(8)*255), b=Math.round(f(4)*255);
  const hex = '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
  document.getElementById('colorHex').value = hex;
  document.getElementById('colorPicker').value = hex;
  document.getElementById('colorRgb').value = `${r}, ${g}, ${b}`;
}
function rgbToHsl(r,g,b) {
  r/=255;g/=255;b/=255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2;
  let h=0,s=0;
  if(max!==min){const d=max-min;s=l>0.5?d/(2-max-min):d/(max+min);switch(max){case r:h=((g-b)/d+(g<b?6:0))/6;break;case g:h=((b-r)/d+2)/6;break;case b:h=((r-g)/d+4)/6;}}
  return `${Math.round(h*360)}, ${Math.round(s*100)}%, ${Math.round(l*100)}%`;
}

// ==================== TIMESTAMP ====================
function updateTs() { document.getElementById('tsNow').textContent = Math.floor(Date.now()/1000); }
setInterval(()=>{ if(document.getElementById('panel-timestamp')?.classList.contains('active')) updateTs(); }, 1000);
function tsToDate() {
  let v = document.getElementById('tsStamp').value.trim();
  if(!v){ document.getElementById('tsDateOut').textContent=''; return; }
  v = parseInt(v);
  if(v < 1e12) v *= 1000; // seconds to ms
  const d = new Date(v);
  document.getElementById('tsDateOut').textContent = isNaN(d.getTime()) ? '无效时间戳' :
    `本地: ${d.toLocaleString('zh-CN')}\nISO: ${d.toISOString()}\nUTC: ${d.toUTCString()}`;
}
function dateToTs() {
  const v = document.getElementById('tsDate').value.trim();
  if(!v){ document.getElementById('tsStampOut').textContent=''; return; }
  const d = new Date(v);
  document.getElementById('tsStampOut').textContent = isNaN(d.getTime()) ? '无效日期' :
    `秒: ${Math.floor(d.getTime()/1000)}\n毫秒: ${d.getTime()}`;
}

// ==================== RADIX ====================
function radixConv(from) {
  let val;
  try {
    if(from==='dec') val=parseInt(document.getElementById('radixDec').value,10);
    else if(from==='bin') val=parseInt(document.getElementById('radixBin').value,2);
    else if(from==='oct') val=parseInt(document.getElementById('radixOct').value,8);
    else val=parseInt(document.getElementById('radixHex').value,16);
  } catch(e) { return; }
  if(isNaN(val)) return;
  if(from!=='dec') document.getElementById('radixDec').value=val;
  if(from!=='bin') document.getElementById('radixBin').value=val.toString(2);
  if(from!=='oct') document.getElementById('radixOct').value=val.toString(8);
  if(from!=='hex') document.getElementById('radixHex').value=val.toString(16).toUpperCase();
}

// ==================== CRON ====================
function setCron(expr) {
  const parts = expr.split(' ');
  for(let i=0;i<5;i++) document.getElementById('cron'+i).value = parts[i]||'*';
  cronParse();
}
function cronParse() {
  const parts = [];
  for(let i=0;i<5;i++) parts.push(document.getElementById('cron'+i).value.trim()||'*');
  const names = ['分钟','小时','日','月','星期'];
  const weekNames = ['日','一','二','三','四','五','六'];
  let desc = [];
  parts.forEach((p,i) => {
    if(p==='*') return;
    if(p.includes('/')) { const [,step]=p.split('/'); desc.push(`每 ${step} ${names[i]}`); }
    else if(p.includes(',')) { const vals=p; desc.push(i===4?`星期 ${vals.split(',').map(v=>weekNames[v]||v).join('、')}`:` ${names[i]} 为 ${vals}`); }
    else if(p.includes('-')) { desc.push(`${names[i]} ${p} `); }
    else { desc.push(i===4?`星期${weekNames[p]||p}`:`${names[i]} 第 ${p}${i<2?'':'号'}`); }
  });
  document.getElementById('cronOut').textContent = `表达式: ${parts.join(' ')}\n含义: ${desc.length?desc.join(', '):'每分钟执行'}`;
}

// ==================== BYTE CONV ====================
function byteConv(from) {
  const units = {B:1,KB:1024,MB:1024**2,GB:1024**3,TB:1024**4};
  const v = parseFloat(document.getElementById('byte'+from).value);
  if(isNaN(v)) return;
  const bytes = v * units[from];
  for(const u in units) {
    if(u!==from) document.getElementById('byte'+u).value = String(Number((bytes/units[u]).toFixed(u==='B'?0:4)));
  }
}

// ==================== HTTP STATUS ====================
function buildHttpTable() {
  const el = document.getElementById('httpTable');
  if(el.innerHTML) return;
  const codes = [
    [100,'Continue','客户端应继续请求'],[101,'Switching Protocols','切换协议'],
    [200,'OK','请求成功'],[201,'Created','已创建'],[204,'No Content','无内容'],[206,'Partial Content','部分内容'],
    [301,'Moved Permanently','永久重定向'],[302,'Found','临时重定向'],[304,'Not Modified','未修改'],[307,'Temporary Redirect','临时重定向'],[308,'Permanent Redirect','永久重定向'],
    [400,'Bad Request','请求错误'],[401,'Unauthorized','未授权'],[403,'Forbidden','禁止访问'],[404,'Not Found','未找到'],[405,'Method Not Allowed','方法不允许'],[408,'Request Timeout','请求超时'],[409,'Conflict','冲突'],[413,'Payload Too Large','请求体过大'],[415,'Unsupported Media Type','不支持的媒体类型'],[422,'Unprocessable Entity','无法处理的实体'],[429,'Too Many Requests','请求过多'],
    [500,'Internal Server Error','服务器内部错误'],[502,'Bad Gateway','网关错误'],[503,'Service Unavailable','服务不可用'],[504,'Gateway Timeout','网关超时'],
  ];
  let html = '<table><thead><tr><th>状态码</th><th>名称</th><th>说明</th></tr></thead><tbody>';
  codes.forEach(([code,name,desc]) => { html += `<tr data-search="${code} ${name} ${desc}"><td><span class="tag">${code}</span></td><td>${name}</td><td>${desc}</td></tr>`; });
  el.innerHTML = html + '</tbody></table>';
}
function httpFilter() {
  const q = document.getElementById('httpSearch').value.toLowerCase();
  document.querySelectorAll('#httpTable tr[data-search]').forEach(r => {
    r.style.display = r.dataset.search.toLowerCase().includes(q) ? '' : 'none';
  });
}

// ==================== URL PARSE ====================
function urlParse() {
  const v = document.getElementById('urlIn').value.trim();
  if(!v){ document.getElementById('urlParts').innerHTML=''; return; }
  try {
    const u = new URL(v);
    let html = '<table><tbody>';
    const parts = [['协议',u.protocol],['主机',u.hostname],['端口',u.port||'(默认)'],['路径',u.pathname],['哈希',u.hash],['来源',u.origin]];
    parts.forEach(([k,val])=>{ html+=`<tr><td style="width:80px;font-weight:500">${k}</td><td style="font-family:var(--mono)">${escHtml(val)}</td></tr>`; });
    if(u.searchParams.toString()) {
      html += '<tr><td colspan="2" style="font-weight:500;padding-top:12px">查询参数</td></tr>';
      u.searchParams.forEach((val,key)=>{ html+=`<tr><td style="font-family:var(--mono);color:var(--primary)">${escHtml(key)}</td><td style="font-family:var(--mono)">${escHtml(val)}</td></tr>`; });
    }
    document.getElementById('urlParts').innerHTML = html+'</tbody></table>';
  } catch(e) { document.getElementById('urlParts').innerHTML = '<span style="color:#ef4444">无效的 URL</span>'; }
}

// ==================== UA PARSE ====================
function uaParse() {
  const ua = document.getElementById('uaIn').value;
  if(!ua){ document.getElementById('uaResult').innerHTML=''; return; }
  let browser='未知', os='未知', engine='未知';
  if(ua.includes('Opera')||ua.includes('OPR/')) browser='Opera';
  else if(ua.includes('Edg/')) browser='Microsoft Edge';
  else if(ua.includes('Chrome/')) browser='Google Chrome';
  else if(ua.includes('Firefox/')) browser='Firefox';
  else if(ua.includes('Safari/')&&!ua.includes('Chrome')) browser='Safari';
  if(ua.includes('Windows')) os='Windows';
  else if(ua.includes('Android')) os='Android';
  else if(ua.includes('iPhone')||ua.includes('iPad')) os='iOS';
  else if(ua.includes('Mac OS')) os='macOS';
  else if(ua.includes('Linux')) os='Linux';
  if(ua.includes('Gecko/')) engine='Gecko';
  if(ua.includes('AppleWebKit/')) engine='WebKit';
  if(ua.includes('Blink') || ua.includes('Chrome/')) engine='Blink';
  document.getElementById('uaResult').innerHTML = `<table><tbody><tr><td style="width:80px;font-weight:500">浏览器</td><td>${browser}</td></tr><tr><td style="font-weight:500">操作系统</td><td>${os}</td></tr><tr><td style="font-weight:500">引擎</td><td>${engine}</td></tr></tbody></table>`;
}

// ==================== IMG BASE64 ====================
function imgToBase64(e) {
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    document.getElementById('imgB64Out').value = ev.target.result;
    document.getElementById('imgPreview').innerHTML = `<img alt="所选图片预览" src="${ev.target.result}" style="max-width:min(100%,300px);max-height:200px;border-radius:var(--radius);border:1px solid var(--border)">`;
  };
  reader.readAsDataURL(file);
}

// ==================== IMAGE COMPOSITING ====================
let composeBaseImg = null, composeOverlayImg = null;
let composeBaseUrl = null, composeOverlayUrl = null;

function composeLoadBase(e) {
  const file = e.target.files[0];
  if(!file) return;
  const img = new Image();
  img.onload = function() {
    composeBaseImg = img;
    composeShowCanvas();
    composeRedraw();
    if(composeBaseUrl) URL.revokeObjectURL(composeBaseUrl);
    composeBaseUrl = img.src;
  };
  img.src = URL.createObjectURL(file);
}

function composeLoadOverlay(e) {
  const file = e.target.files[0];
  if(!file) return;
  const img = new Image();
  img.onload = function() {
    composeOverlayImg = img;
    composeRedraw();
    if(composeOverlayUrl) URL.revokeObjectURL(composeOverlayUrl);
    composeOverlayUrl = img.src;
  };
  img.src = URL.createObjectURL(file);
}

function composeShowCanvas() {
  if(!composeBaseImg) return;
  const canvas = document.getElementById('composeCanvas');
  const placeholder = document.getElementById('composePlaceholder');
  const maxW = 800;
  const scale = Math.min(1, maxW / composeBaseImg.naturalWidth);
  canvas.width = composeBaseImg.naturalWidth * scale;
  canvas.height = composeBaseImg.naturalHeight * scale;
  canvas.style.display = 'inline-block';
  canvas.style.border = '2px solid var(--border)';
  placeholder.style.display = 'none';
  document.getElementById('composeScaleVal').textContent = document.getElementById('composeScale').value + '%';
}

function composeRedraw() {
  const canvas = document.getElementById('composeCanvas');
  if(!canvas || !composeBaseImg) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(composeBaseImg, 0, 0, canvas.width, canvas.height);

  if(composeOverlayImg) {
    const scale = parseInt(document.getElementById('composeScale').value) / 100;
    const x = parseInt(document.getElementById('composeX').value) || 0;
    const y = parseInt(document.getElementById('composeY').value) || 0;
    const ow = composeOverlayImg.naturalWidth * scale;
    const oh = composeOverlayImg.naturalHeight * scale;
    ctx.drawImage(composeOverlayImg, x, y, ow, oh);
  }
  document.getElementById('composeScaleVal').textContent = document.getElementById('composeScale').value + '%';
}

function composeDownload() {
  const canvas = document.getElementById('composeCanvas');
  if(!canvas || !composeBaseImg) { toast('请先选择底图'); return; }
  const link = document.createElement('a');
  link.download = 'composite.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function composeReset() {
  document.getElementById('baseFile').value = document.getElementById('overlayFile').value = '';
  composeBaseImg = null;
  composeOverlayImg = null;
  if(composeBaseUrl) { URL.revokeObjectURL(composeBaseUrl); composeBaseUrl = null; }
  if(composeOverlayUrl) { URL.revokeObjectURL(composeOverlayUrl); composeOverlayUrl = null; }
  const canvas = document.getElementById('composeCanvas');
  canvas.style.display = 'none';
  document.getElementById('composePlaceholder').style.display = '';
  document.getElementById('composeScale').value = 100;
  document.getElementById('composeX').value = 0;
  document.getElementById('composeY').value = 0;
  document.getElementById('composeScaleVal').textContent = '100%';
}

// Load specialized local libraries only on demand.
const libraries = new Map();
function loadLibrary(name) {
  if (!libraries.has(name)) {
    const ready = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'js/vendor/' + name + '.js';
      script.onload = resolve;
      script.onerror = () => {
        libraries.delete(name);
        reject(Error('组件加载失败，请刷新重试'));
      };
      document.head.append(script);
    });
    libraries.set(name, ready);
  }
  return libraries.get(name);
}

async function jsonToYaml() {
  try {
    await loadLibrary('js-yaml-4.3.3');
    byId('jyYaml').value = jsyaml.dump(JSON.parse(byId('jyJson').value), {schema:jsyaml.JSON_SCHEMA});
  } catch (e) { toast('转换失败，' + e.message.slice(0,85)); }
}
async function yamlToJson() {
  try {
    await loadLibrary('js-yaml-4.3.3');
    const obj = jsyaml.load(byId('jyYaml').value, {schema:jsyaml.JSON_SCHEMA});
    if (obj === undefined) return toast('请先输入 YAML');
    // Do not expand arbitrary shared/cyclic YAML graphs into JSON.
    const seen = new WeakSet();
    byId('jyJson').value = JSON.stringify(obj, (key,value) => {
      if (value && typeof value === 'object') {
        if (seen.has(value)) throw Error('暂不支持重复引用的 YAML 对象');
        seen.add(value);
      }
      return value;
    }, 2);
  } catch (e) { toast('转换失败，' + e.message.slice(0,85)); }
}

async function genQr() {
  const el = byId('qrOut');
  el.replaceChildren();
  if (!byId('qrIn').value.trim()) return toast('请先输入文字或网址');
  try {
    await loadLibrary('qrcode-2.0.4');
    const text = byId('qrIn').value;
    if (!text.trim()) return;
    if (new TextEncoder().encode(text).length > 2331) return toast('内容太长，请缩短后再生成');
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const qr = qrcode(0,'M');
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = (n + 8)*8;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = 'black';
    for (let y=0; y<n; y++) {
      for (let x=0; x<n; x++) if (qr.isDark(y,x)) ctx.fillRect(32+x*8,32+y*8,8,8);
    }
    const img = new Image();
    img.src = canvas.toDataURL();
    img.alt = '生成的二维码';
    const link = document.createElement('a');
    link.href = img.src;
    link.download = 'qrcode.png';
    link.className = 'btn';
    link.textContent = '下载二维码';
    el.replaceChildren(img,link);
  } catch (e) { toast(e.message || '二维码生成失败，请缩短内容后重试'); }
}
