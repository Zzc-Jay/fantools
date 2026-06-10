// ==================== TEMPLATE HELPERS ====================
const T = {
  textarea(id, placeholder, label, cls) {
    const sizeClass = {'lg':'textarea-lg','sm':'textarea-sm'}[cls]||'';
    return `<label>${label||''}</label><textarea id="${id}" class="${sizeClass}" placeholder="${placeholder||''}"></textarea>`;
  },
  input(id, placeholder, label, type) {
    return `<label>${label||''}</label><input type="${type||'text'}" id="${id}" placeholder="${placeholder||''}">`;
  },
  output(id, label) {
    return `${label?`<label>${label}</label>`:''}<div class="output-area" id="${id}"></div>`;
  },
  outputReadonly(id, label) {
    return `${label?`<label>${label}</label>`:''}<textarea id="${id}" class="textarea-lg" readonly></textarea>`;
  },
  btns(buttons) {
    return `<div class="btn-group">${buttons.map(b=>`<button class="btn${b.primary?' btn-primary':''}" onclick="${b.onclick}">${b.label}</button>`).join('')}</div>`;
  },
  card(content) { return `<div class="card">${content}</div>`; },
  row(cols) { return `<div class="row">${cols.map(c=>`<div class="col">${c}</div>`).join('')}</div>`; },
};

// ==================== TOOL DEFINITIONS ====================
const tools = [
  // --- 代码格式化 ---
  { id:'json-fmt', group:'代码格式化', icon:'{ }', name:'JSON 格式化', desc:'JSON 美化、压缩与校验', html: T.card(
    T.textarea('jsonFmtIn', '{"name":"fan","age":18}', '输入 JSON', 'lg') +
    T.btns([{label:'格式化',onclick:"jsonFmt('fmt')",primary:true},{label:'压缩',onclick:"jsonFmt('min')"},{label:'校验',onclick:"jsonFmt('validate')"},{label:'复制结果',onclick:"copyOutput('jsonFmtOut')"}]) +
    T.output('jsonFmtOut', '输出')
  )},
  { id:'html-fmt', group:'代码格式化', icon:'&lt;&gt;', name:'HTML 格式化', desc:'HTML 代码美化与压缩', html:`
    <div class="card">
      <label>输入 HTML</label>
      <textarea id="htmlFmtIn" class="textarea-lg" placeholder="<div><p>Hello</p></div>"></textarea>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="htmlFmt('fmt')">格式化</button>
        <button class="btn" onclick="htmlFmt('min')">压缩</button>
        <button class="btn" onclick="copyOutput('htmlFmtOut')">复制结果</button>
      </div>
      <label>输出</label>
      <div class="output-area" id="htmlFmtOut"></div>
    </div>`},
  { id:'css-fmt', group:'代码格式化', icon:'#', name:'CSS 格式化', desc:'CSS 代码美化与压缩', html:`
    <div class="card">
      <label>输入 CSS</label>
      <textarea id="cssFmtIn" class="textarea-lg" placeholder="body{margin:0;padding:0}"></textarea>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="cssFmt('fmt')">格式化</button>
        <button class="btn" onclick="cssFmt('min')">压缩</button>
        <button class="btn" onclick="copyOutput('cssFmtOut')">复制结果</button>
      </div>
      <label>输出</label>
      <div class="output-area" id="cssFmtOut"></div>
    </div>`},
  { id:'sql-fmt', group:'代码格式化', icon:'Q', name:'SQL 格式化', desc:'SQL 语句美化', html:`
    <div class="card">
      <label>输入 SQL</label>
      <textarea id="sqlFmtIn" class="textarea-lg" placeholder="SELECT id, name FROM users WHERE age > 18 ORDER BY name"></textarea>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="sqlFmt()">格式化</button>
        <button class="btn" onclick="copyOutput('sqlFmtOut')">复制结果</button>
      </div>
      <label>输出</label>
      <div class="output-area" id="sqlFmtOut"></div>
    </div>`},
  { id:'xml-fmt', group:'代码格式化', icon:'X', name:'XML 格式化', desc:'XML 美化与压缩', html:`
    <div class="card">
      <label>输入 XML</label>
      <textarea id="xmlFmtIn" class="textarea-lg" placeholder='<root><item id="1"><name>Test</name></item></root>'></textarea>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="xmlFmt('fmt')">格式化</button>
        <button class="btn" onclick="xmlFmt('min')">压缩</button>
        <button class="btn" onclick="copyOutput('xmlFmtOut')">复制结果</button>
      </div>
      <label>输出</label>
      <div class="output-area" id="xmlFmtOut"></div>
    </div>`},
  { id:'json-yaml', group:'代码格式化', icon:'Y', name:'JSON / YAML 互转', desc:'JSON 与 YAML 格式互相转换', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label>JSON</label>
          <textarea id="jyJson" class="textarea-lg" placeholder='{"key": "value"}'></textarea>
        </div>
        <div class="col">
          <label>YAML</label>
          <textarea id="jyYaml" class="textarea-lg" placeholder="key: value"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="jsonToYaml()">JSON -> YAML</button>
        <button class="btn btn-primary" onclick="yamlToJson()">YAML -> JSON</button>
      </div>
    </div>`},
  { id:'md-preview', group:'代码格式化', icon:'M', name:'Markdown 预览', desc:'实时预览 Markdown 渲染效果', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label>Markdown 输入</label>
          <textarea id="mdIn" class="textarea-lg" oninput="mdPreview()" placeholder="# Hello\n\n**bold** and *italic*\n\n- item1\n- item2\n\n\`code\`"></textarea>
        </div>
        <div class="col">
          <label>预览</label>
          <div class="output-area" id="mdOut" style="min-height:200px"></div>
        </div>
      </div>
    </div>`},

  { id:'stroke-sort', group:'文本处理', icon:'画', name:'姓名笔画排序', desc:'按姓氏笔画排列姓名顺序', html:`
    <div class="card">
      <label>输入姓名（换行、空格、逗号、顿号分隔）</label>
      <textarea id="strokeIn" class="textarea-lg" placeholder="张三\n王五\n欧阳明\n李四"></textarea>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="strokeSort()">按姓氏笔画排序</button>
        <button class="btn" onclick="copyOutput('strokeOut')">复制结果</button>
        <button class="btn" onclick="document.getElementById('strokeIn').value='';document.getElementById('strokeOut').textContent=''">清空</button>
      </div>
      <label>排序结果</label>
      <div class="output-area" id="strokeOut"></div>
    </div>`},

  // --- 编码与解码 ---
  { id:'ascii', group:'编码与解码', icon:'A', name:'ASCII 码表', desc:'ASCII 字符与编码互查', html:`
    <div class="card">
      <div class="row" style="margin-bottom:16px">
        <div class="col">
          <label>字符</label>
          <input type="text" id="asciiChar" placeholder="输入字符，如 A" oninput="asciiFromChar()" maxlength="1">
        </div>
        <div class="col">
          <label>十进制</label>
          <input type="number" id="asciiDec" placeholder="65" oninput="asciiFromDec()">
        </div>
        <div class="col">
          <label>十六进制</label>
          <input type="text" id="asciiHex" placeholder="41" oninput="asciiFromHex()">
        </div>
        <div class="col">
          <label>二进制</label>
          <input type="text" id="asciiBin" placeholder="01000001" oninput="asciiFromBin()">
        </div>
      </div>
      <label>常用 ASCII 码表</label>
      <div class="table-wrap">
        <table id="asciiTable"></table>
      </div>
    </div>`},
  { id:'base64', group:'编码与解码', icon:'B', name:'Base64 编解码', desc:'文本 Base64 编码与解码', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label>原文</label>
          <textarea id="b64Plain" class="textarea-sm" placeholder="Hello World"></textarea>
        </div>
        <div class="col">
          <label>Base64</label>
          <textarea id="b64Encoded" class="textarea-sm" placeholder="SGVsbG8gV29ybGQ="></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="b64Encode()">编码 -></button>
        <button class="btn btn-primary" onclick="b64Decode()"><- 解码</button>
      </div>
    </div>`},
  { id:'url-codec', group:'编码与解码', icon:'%', name:'URL 编解码', desc:'URL 编码与解码', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label>原文</label>
          <textarea id="urlPlain" class="textarea-sm" placeholder="你好 世界&key=value"></textarea>
        </div>
        <div class="col">
          <label>URL 编码</label>
          <textarea id="urlEncoded" class="textarea-sm" placeholder="%E4%BD%A0%E5%A5%BD"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="urlEncode()">编码 -></button>
        <button class="btn btn-primary" onclick="urlDecode()"><- 解码</button>
      </div>
    </div>`},
  { id:'html-entity', group:'编码与解码', icon:'&amp;', name:'HTML 实体编解码', desc:'HTML 实体编码与解码', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label>原文</label>
          <textarea id="htePlain" class="textarea-sm" placeholder='<div class="test">&copy;</div>'></textarea>
        </div>
        <div class="col">
          <label>HTML 实体</label>
          <textarea id="hteEncoded" class="textarea-sm" placeholder="&amp;lt;div&amp;gt;"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="hteEncode()">编码 -></button>
        <button class="btn btn-primary" onclick="hteDecode()"><- 解码</button>
      </div>
    </div>`},
  { id:'unicode', group:'编码与解码', icon:'U', name:'Unicode 编解码', desc:'Unicode 与中文互转', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label>原文</label>
          <textarea id="uniPlain" class="textarea-sm" placeholder="你好世界"></textarea>
        </div>
        <div class="col">
          <label>Unicode</label>
          <textarea id="uniEncoded" class="textarea-sm" placeholder="\\u4f60\\u597d\\u4e16\\u754c"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="uniEncode()">编码 -></button>
        <button class="btn btn-primary" onclick="uniDecode()"><- 解码</button>
      </div>
    </div>`},
  { id:'jwt', group:'编码与解码', icon:'J', name:'JWT 解析', desc:'解析 JWT Token 内容', html:`
    <div class="card">
      <label>输入 JWT Token</label>
      <textarea id="jwtIn" class="textarea-sm" placeholder="eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.xxx" oninput="jwtParse()"></textarea>
      <div style="margin-top:12px">
        <label>Header</label>
        <div class="output-area" id="jwtHeader"></div>
        <label style="margin-top:12px">Payload</label>
        <div class="output-area" id="jwtPayload"></div>
      </div>
    </div>`},

  // --- 加密与哈希 ---
  { id:'hash', group:'加密与哈希', icon:'#', name:'哈希生成', desc:'MD5 / SHA-1 / SHA-256 / SHA-512', html:`
    <div class="card">
      <label>输入文本</label>
      <textarea id="hashIn" class="textarea-sm" placeholder="Hello World" oninput="debounceHash()"></textarea>
      <div style="margin-top:12px">
        <label>MD5</label><div class="output-area" id="hashMd5" style="min-height:auto;padding:8px 12px;margin-bottom:8px"></div>
        <label>SHA-1</label><div class="output-area" id="hashSha1" style="min-height:auto;padding:8px 12px;margin-bottom:8px"></div>
        <label>SHA-256</label><div class="output-area" id="hashSha256" style="min-height:auto;padding:8px 12px;margin-bottom:8px"></div>
        <label>SHA-512</label><div class="output-area" id="hashSha512" style="min-height:auto;padding:8px 12px"></div>
      </div>
    </div>`},

  // --- 文本处理 ---
  { id:'regex', group:'文本处理', icon:'.*', name:'正则表达式测试', desc:'实时匹配高亮与分组捕获', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px">
        <label style="margin:0;white-space:nowrap">正则表达式</label>
        <span>/</span>
        <input type="text" id="regexPattern" placeholder="\\d+" style="flex:1" oninput="regexTest()">
        <span>/</span>
        <input type="text" id="regexFlags" value="g" style="width:50px" oninput="regexTest()">
      </div>
      <label>测试文本</label>
      <textarea id="regexText" class="textarea-sm" oninput="regexTest()" placeholder="Hello 123 World 456"></textarea>
      <label style="margin-top:12px">匹配结果</label>
      <div class="output-area" id="regexResult"></div>
      <label style="margin-top:12px">匹配详情</label>
      <div class="output-area" id="regexMatches" style="min-height:40px"></div>
    </div>`},
  { id:'diff', group:'文本处理', icon:'D', name:'文本对比', desc:'对比两段文本的差异', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label>原始文本</label>
          <textarea id="diffA" class="textarea-lg" placeholder="原始文本"></textarea>
        </div>
        <div class="col">
          <label>修改后文本</label>
          <textarea id="diffB" class="textarea-lg" placeholder="修改后的文本"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="textDiff()">对比</button>
      </div>
      <label>差异结果</label>
      <div class="output-area" id="diffOut" style="white-space:pre;padding:0"></div>
    </div>`},
  { id:'case-conv', group:'文本处理', icon:'Aa', name:'大小写转换', desc:'camelCase / snake_case / UPPER 等', html:`
    <div class="card">
      <label>输入文本</label>
      <input type="text" id="caseIn" placeholder="hello world / helloWorld / hello_world" oninput="caseConvert()">
      <div style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div><label>camelCase</label><div class="output-area" id="caseCamel" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></div></div>
        <div><label>PascalCase</label><div class="output-area" id="casePascal" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></div></div>
        <div><label>snake_case</label><div class="output-area" id="caseSnake" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></div></div>
        <div><label>UPPER_SNAKE</label><div class="output-area" id="caseUpper" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></div></div>
        <div><label>kebab-case</label><div class="output-area" id="caseKebab" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></div></div>
        <div><label>UPPER CASE</label><div class="output-area" id="caseUpperAll" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></div></div>
      </div>
    </div>`},
  { id:'text-tools', group:'文本处理', icon:'T', name:'文本统计与处理', desc:'去重 / 排序 / 统计字数行数', html:`
    <div class="card">
      <label>输入文本</label>
      <textarea id="ttIn" class="textarea-lg" placeholder="每行一个条目..." oninput="textStats()"></textarea>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn" onclick="ttSort()">排序</button>
        <button class="btn" onclick="ttDedup()">去重</button>
        <button class="btn" onclick="ttReverse()">反转</button>
        <button class="btn" onclick="ttTrim()">去空行</button>
        <button class="btn" onclick="ttShuffle()">打乱</button>
        <button class="btn" onclick="ttAddLineNo()">加行号</button>
      </div>
      <div class="inline-group" style="gap:20px;margin-bottom:12px">
        <span class="tag" id="ttChars">字符: 0</span>
        <span class="tag" id="ttWords">词数: 0</span>
        <span class="tag" id="ttLines">行数: 0</span>
        <span class="tag" id="ttBytes">字节: 0</span>
      </div>
    </div>`},
  { id:'csv-json', group:'文本处理', icon:'C', name:'CSV / JSON 互转', desc:'CSV 与 JSON 格式互相转换', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label>CSV</label>
          <textarea id="csvData" class="textarea-lg" placeholder="name,age,city\nAlice,25,Beijing\nBob,30,Shanghai"></textarea>
        </div>
        <div class="col">
          <label>JSON</label>
          <textarea id="csvJson" class="textarea-lg" placeholder='[{"name":"Alice","age":"25","city":"Beijing"}]'></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="csvToJson()">CSV -> JSON</button>
        <button class="btn btn-primary" onclick="jsonToCsv()">JSON -> CSV</button>
      </div>
    </div>`},

  // --- 数据生成 ---
  { id:'uuid', group:'数据生成', icon:'U', name:'UUID / ULID 生成', desc:'生成随机 UUID v4 和 ULID', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px">
        <label style="margin:0">生成数量</label>
        <input type="number" id="uuidCount" value="5" style="width:80px" min="1" max="100">
        <button class="btn btn-primary" onclick="genUuid()">生成 UUID</button>
        <button class="btn btn-primary" onclick="genUlid()">生成 ULID</button>
        <button class="btn" onclick="copyOutput('uuidOut')">复制</button>
      </div>
      <div class="output-area" id="uuidOut"></div>
    </div>`},
  { id:'password', group:'数据生成', icon:'*', name:'密码生成器', desc:'生成随机强密码', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px;flex-wrap:wrap">
        <label style="margin:0">长度</label>
        <input type="number" id="pwdLen" value="16" style="width:70px" min="4" max="128">
        <label style="margin:0"><input type="checkbox" id="pwdUpper" checked> 大写</label>
        <label style="margin:0"><input type="checkbox" id="pwdLower" checked> 小写</label>
        <label style="margin:0"><input type="checkbox" id="pwdDigit" checked> 数字</label>
        <label style="margin:0"><input type="checkbox" id="pwdSymbol" checked> 符号</label>
        <label style="margin:0">数量</label>
        <input type="number" id="pwdCount" value="5" style="width:70px" min="1" max="50">
        <button class="btn btn-primary" onclick="genPwd()">生成</button>
        <button class="btn" onclick="copyOutput('pwdOut')">复制</button>
      </div>
      <div class="output-area" id="pwdOut"></div>
    </div>`},
  { id:'lorem', group:'数据生成', icon:'L', name:'Lorem Ipsum', desc:'生成占位文本', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px">
        <label style="margin:0">段落数</label>
        <input type="number" id="loremCount" value="3" style="width:70px" min="1" max="20">
        <button class="btn btn-primary" onclick="genLorem()">生成</button>
        <button class="btn" onclick="copyOutput('loremOut')">复制</button>
      </div>
      <div class="output-area" id="loremOut"></div>
    </div>`},

  // --- 颜色工具 ---
  { id:'color', group:'颜色工具', icon:'C', name:'颜色转换', desc:'HEX / RGB / HSL 颜色互转', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:16px">
        <input type="color" id="colorPicker" value="#4f46e5" onchange="colorFromPicker()" style="width:48px;height:48px;border:1px solid var(--border);border-radius:var(--radius);cursor:pointer;padding:2px">
        <div style="flex:1;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
          <div><label>HEX</label><input type="text" id="colorHex" value="#4f46e5" oninput="colorFromHex()"></div>
          <div><label>RGB</label><input type="text" id="colorRgb" value="79, 70, 229" oninput="colorFromRgb()"></div>
          <div><label>HSL</label><input type="text" id="colorHsl" value="243, 76%, 59%" oninput="colorFromHsl()"></div>
        </div>
      </div>
    </div>`},

  // --- 时间与数字 ---
  { id:'timestamp', group:'时间与数字', icon:'T', name:'时间戳转换', desc:'Unix 时间戳与日期互转', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px">
        <label style="margin:0">当前时间戳</label>
        <span class="result-box" id="tsNow"></span>
        <button class="btn" onclick="copyText(document.getElementById('tsNow').textContent)">复制</button>
      </div>
      <div class="row" style="margin-top:12px">
        <div class="col">
          <label>时间戳 (秒/毫秒)</label>
          <input type="text" id="tsStamp" placeholder="1700000000" oninput="tsToDate()">
          <label style="margin-top:8px">结果</label>
          <div class="output-area" id="tsDateOut" style="min-height:auto;padding:8px 12px"></div>
        </div>
        <div class="col">
          <label>日期时间</label>
          <input type="text" id="tsDate" placeholder="2024-01-01 12:00:00" oninput="dateToTs()">
          <label style="margin-top:8px">结果</label>
          <div class="output-area" id="tsStampOut" style="min-height:auto;padding:8px 12px"></div>
        </div>
      </div>
    </div>`},
  { id:'radix', group:'时间与数字', icon:'0x', name:'进制转换', desc:'2 / 8 / 10 / 16 进制互转', html:`
    <div class="card">
      <div class="row">
        <div class="col"><label>十进制</label><input type="text" id="radixDec" placeholder="255" oninput="radixConv('dec')"></div>
        <div class="col"><label>二进制</label><input type="text" id="radixBin" placeholder="11111111" oninput="radixConv('bin')"></div>
        <div class="col"><label>八进制</label><input type="text" id="radixOct" placeholder="377" oninput="radixConv('oct')"></div>
        <div class="col"><label>十六进制</label><input type="text" id="radixHex" placeholder="FF" oninput="radixConv('hex')"></div>
      </div>
    </div>`},
  { id:'cron', group:'时间与数字', icon:'*', name:'Cron 表达式', desc:'Cron 表达式解析与说明', html:`
    <div class="card">
      <label>输入 Cron 表达式</label>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:12px">
        <div class="cron-part"><input type="text" id="cron0" value="0" oninput="cronParse()"><small>分</small></div>
        <div class="cron-part"><input type="text" id="cron1" value="*" oninput="cronParse()"><small>时</small></div>
        <div class="cron-part"><input type="text" id="cron2" value="*" oninput="cronParse()"><small>日</small></div>
        <div class="cron-part"><input type="text" id="cron3" value="*" oninput="cronParse()"><small>月</small></div>
        <div class="cron-part"><input type="text" id="cron4" value="*" oninput="cronParse()"><small>周</small></div>
      </div>
      <div class="inline-group" style="margin-bottom:12px;gap:4px">
        <span class="tag">常用:</span>
        <button class="btn" onclick="setCron('0 * * * *')">每小时</button>
        <button class="btn" onclick="setCron('0 0 * * *')">每天 0 点</button>
        <button class="btn" onclick="setCron('0 9 * * 1')">每周一 9 点</button>
        <button class="btn" onclick="setCron('0 0 1 * *')">每月 1 号</button>
        <button class="btn" onclick="setCron('*/5 * * * *')">每 5 分钟</button>
        <button class="btn" onclick="setCron('0 9,18 * * *')">每天 9 和 18 点</button>
      </div>
      <label>表达式含义</label>
      <div class="output-area" id="cronOut" style="min-height:auto;padding:8px 12px"></div>
    </div>`},
  { id:'byte-conv', group:'时间与数字', icon:'B', name:'字节单位换算', desc:'KB / MB / GB / TB 互相换算', html:`
    <div class="card">
      <div class="row">
        <div class="col"><label>字节 (B)</label><input type="text" id="byteB" oninput="byteConv('B')"></div>
        <div class="col"><label>KB</label><input type="text" id="byteKB" oninput="byteConv('KB')"></div>
        <div class="col"><label>MB</label><input type="text" id="byteMB" oninput="byteConv('MB')"></div>
        <div class="col"><label>GB</label><input type="text" id="byteGB" oninput="byteConv('GB')"></div>
        <div class="col"><label>TB</label><input type="text" id="byteTB" oninput="byteConv('TB')"></div>
      </div>
    </div>`},

  // --- 网络与 API ---
  { id:'http-status', group:'网络与 API', icon:'H', name:'HTTP 状态码', desc:'HTTP 状态码速查表', html:`
    <div class="card">
      <div class="sidebar-search" style="padding:0 0 12px"><input type="text" id="httpSearch" placeholder="搜索状态码或描述..." oninput="httpFilter()"></div>
      <div class="table-wrap" id="httpTable"></div>
    </div>`},
  { id:'url-parse', group:'网络与 API', icon:'U', name:'URL 参数解析', desc:'解析 URL 的各个组成部分', html:`
    <div class="card">
      <label>输入 URL</label>
      <input type="text" id="urlIn" placeholder="https://example.com:8080/path?key=value&foo=bar#hash" oninput="urlParse()">
      <div style="margin-top:12px" id="urlParts"></div>
    </div>`},
  { id:'ua-parse', group:'网络与 API', icon:'U', name:'User-Agent 解析', desc:'解析浏览器 User-Agent 信息', html:`
    <div class="card">
      <label>输入 User-Agent</label>
      <textarea id="uaIn" class="textarea-sm" oninput="uaParse()"></textarea>
      <div class="btn-group" style="margin-top:8px"><button class="btn" onclick="document.getElementById('uaIn').value=navigator.userAgent;uaParse()">使用当前浏览器 UA</button></div>
      <div id="uaResult" style="margin-top:8px"></div>
    </div>`},

  // --- 图片工具 ---
  { id:'img-base64', group:'图片工具', icon:'I', name:'图片转 Base64', desc:'图片文件转 Base64 编码', html:`
    <div class="card">
      <label>选择图片</label>
      <input type="file" accept="image/*" onchange="imgToBase64(event)" style="margin-bottom:12px">
      <label>Base64 结果</label>
      <textarea id="imgB64Out" class="textarea-lg" readonly></textarea>
      <div class="btn-group" style="margin-top:8px">
        <button class="btn" onclick="copyOutput('imgB64Out')">复制</button>
      </div>
      <div id="imgPreview" style="margin-top:12px"></div>
    </div>`},
  { id:'qrcode', group:'图片工具', icon:'Q', name:'二维码生成', desc:'生成文本或网址二维码', html:`
    <div class="card">
      <label>输入内容</label>
      <textarea id="qrIn" class="textarea-sm" placeholder="https://example.com"></textarea>
      <div class="btn-group" style="margin-top:8px">
        <button class="btn btn-primary" onclick="genQr()">生成二维码</button>
        <button class="btn" onclick="document.getElementById('qrOut').innerHTML='';document.getElementById('qrIn').value=''">清空</button>
      </div>
      <div id="qrOut" style="margin-top:12px;text-align:center"></div>
    </div>`},
  { id:'img-compose', group:'图片工具', icon:'+', name:'图片拼图', desc:'底图与附加图叠加合成，可调位置和大小', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label>底图（铺满）</label>
          <input type="file" accept="image/*" onchange="composeLoadBase(event)">
        </div>
        <div class="col">
          <label>附加图（叠加）</label>
          <input type="file" accept="image/*" onchange="composeLoadOverlay(event)">
        </div>
      </div>
      <div class="row" style="margin-top:12px">
        <div class="col"><label>缩放比例</label><input type="range" id="composeScale" min="5" max="200" value="100" oninput="composeRedraw()"></div>
        <div class="col"><label>数值</label><span id="composeScaleVal" style="font-family:var(--mono);font-size:.85rem">100%</span></div>
      </div>
      <div class="row" style="margin-top:8px">
        <div class="col"><label>X 偏移 (px)</label><input type="number" id="composeX" value="0" oninput="composeRedraw()" step="1"></div>
        <div class="col"><label>Y 偏移 (px)</label><input type="number" id="composeY" value="0" oninput="composeRedraw()" step="1"></div>
      </div>
      <div style="margin-top:12px; text-align:center">
        <canvas id="composeCanvas" style="display:none; max-width:100%; border:2px solid var(--border); border-radius:4px"></canvas>
        <div id="composePlaceholder" style="padding:60px 20px; color:var(--text2); font-size:.85rem; border:2px dashed var(--border); border-radius:4px">请选择底图</div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button class="btn btn-primary" onclick="composeDownload()">导出合成图</button>
        <button class="btn" onclick="composeReset()">重置</button>
      </div>
    </div>`},
];
