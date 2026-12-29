// Tool descriptions and trusted, static panel templates
const tools = [
  { id:'json-fmt', group:'代码格式化', name:'JSON 格式化', desc:'美化、压缩和校验 JSON 数据', sample:'{\n  "name":"FanTools",\n  "version":"1.0",\n  "tags":["Web","JSON"],\n  "count":34,\n  "online":true\n}' },
  { id:'html-fmt', group:'代码格式化', name:'HTML 格式化', desc:'整理 HTML 标签的缩进与间距', sample:'<main><section><h1>FanTools</h1><p>Hello World</p></section></main>' },
  { id:'css-fmt', group:'代码格式化', name:'CSS 格式化', desc:'整理 CSS 样式或压缩空白字符', sample:'body{margin:0;padding:0;}\n.logo{display:flex;gap:10px;}' },
  { id:'sql-fmt', group:'代码格式化', name:'SQL 格式化', desc:'按关键字分行，方便阅读 SQL 语句', sample:'select id, name from users where age > 18 order by name' },
  { id:'xml-fmt', group:'代码格式化', name:'XML 格式化', desc:'整理 XML 标签的缩进与间距', sample:'<root><item id="1"><name>FanTools</name></item></root>' },
  { id:'json-yaml', group:'代码格式化', icon:'Y', name:'JSON / YAML 互转', desc:'JSON 与 YAML 格式互相转换', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label for="jyJson">JSON</label>
          <textarea id="jyJson" spellcheck="false" class="textarea-lg" placeholder='{"key": "value"}'></textarea>
        </div>
        <div class="col">
          <label for="jyYaml">YAML</label>
          <textarea id="jyYaml" spellcheck="false" class="textarea-lg" placeholder="key: value"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button type="button" class="btn btn-primary" onclick="jsonToYaml()">JSON → YAML</button>
        <button type="button" class="btn btn-primary" onclick="yamlToJson()">YAML → JSON</button>
      </div>
    </div>`},
  { id:'md-preview', group:'代码格式化', icon:'M', name:'Markdown 预览', desc:'实时预览 Markdown 渲染效果', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label for="mdIn">Markdown 输入</label>
          <textarea id="mdIn" class="textarea-lg" oninput="mdPreview()" placeholder="# Hello\n\n**bold** and *italic*\n\n- item1\n- item2\n\n\`code\`"></textarea>
        </div>
        <div class="col">
          <span class="field-label">预览</span>
          <div class="output-area" id="mdOut"></div>
        </div>
      </div>
    </div>`},

  { id:'stroke-sort', group:'文本处理', icon:'画', name:'姓名笔画排序', desc:'按姓氏笔画排列姓名顺序', html:`
    <div class="card">
      <label for="strokeIn">输入姓名（换行、空格、逗号、顿号分隔）</label>
      <textarea id="strokeIn" class="textarea-lg" placeholder="张三\n王五\n欧阳明\n李四"></textarea>
      <div class="btn-group" style="margin-top:12px">
        <button type="button" class="btn btn-primary" onclick="strokeSort()">按姓氏笔画排序</button>
        <button type="button" class="btn" onclick="copyOutput('strokeOut')">复制结果</button>
        <button type="button" class="btn" onclick="document.getElementById('strokeIn').value='';document.getElementById('strokeOut').textContent=''">清空</button>
      </div>
      <span class="field-label">排序结果</span>
      <div class="output-area" id="strokeOut"></div>
    </div>`},

  // --- 编码与解码 ---
  { id:'ascii', group:'编码与解码', icon:'A', name:'ASCII 码表', desc:'ASCII 字符与编码互查', html:`
    <div class="card">
      <div class="row" style="margin-bottom:16px">
        <div class="col">
          <label for="asciiChar">字符</label>
          <input type="text" id="asciiChar" placeholder="输入字符，如 A" oninput="asciiFromChar()" maxlength="1">
        </div>
        <div class="col">
          <label for="asciiDec">十进制</label>
          <input type="number" id="asciiDec" placeholder="65" oninput="asciiFromDec()">
        </div>
        <div class="col">
          <label for="asciiHex">十六进制</label>
          <input type="text" id="asciiHex" placeholder="41" oninput="asciiFromHex()">
        </div>
        <div class="col">
          <label for="asciiBin">二进制</label>
          <input type="text" id="asciiBin" placeholder="01000001" oninput="asciiFromBin()">
        </div>
      </div>
      <span class="field-label">常用 ASCII 码表</span>
      <div class="table-wrap" role="region" aria-label="ASCII 码表" tabindex="0">
        <table id="asciiTable"></table>
      </div>
    </div>`},
  { id:'base64', group:'编码与解码', icon:'B', name:'Base64 编解码', desc:'文本 Base64 编码与解码', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label for="b64Plain">原文</label>
          <textarea id="b64Plain" class="textarea-sm" placeholder="Hello World"></textarea>
        </div>
        <div class="col">
          <label for="b64Encoded">Base64</label>
          <textarea id="b64Encoded" class="textarea-sm" placeholder="SGVsbG8gV29ybGQ="></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button type="button" class="btn btn-primary" onclick="b64Encode()">编码 →</button>
        <button type="button" class="btn btn-primary" onclick="b64Decode()">← 解码</button>
      </div>
    </div>`},
  { id:'url-codec', group:'编码与解码', icon:'%', name:'URL 编解码', desc:'URL 编码与解码', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label for="urlPlain">原文</label>
          <textarea id="urlPlain" class="textarea-sm" placeholder="你好 世界&amp;key=value"></textarea>
        </div>
        <div class="col">
          <label for="urlEncoded">URL 编码</label>
          <textarea id="urlEncoded" class="textarea-sm" placeholder="%E4%BD%A0%E5%A5%BD"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button type="button" class="btn btn-primary" onclick="urlEncode()">编码 →</button>
        <button type="button" class="btn btn-primary" onclick="urlDecode()">← 解码</button>
      </div>
    </div>`},
  { id:'html-entity', group:'编码与解码', icon:'&amp;', name:'HTML 实体编解码', desc:'HTML 实体编码与解码', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label for="htePlain">原文</label>
          <textarea id="htePlain" class="textarea-sm" placeholder='<div class="test">&amp;copy;</div>'></textarea>
        </div>
        <div class="col">
          <label for="hteEncoded">HTML 实体</label>
          <textarea id="hteEncoded" class="textarea-sm" placeholder="&amp;lt;div&amp;gt;"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button type="button" class="btn btn-primary" onclick="hteEncode()">编码 →</button>
        <button type="button" class="btn btn-primary" onclick="hteDecode()">← 解码</button>
      </div>
    </div>`},
  { id:'unicode', group:'编码与解码', icon:'U', name:'Unicode 编解码', desc:'Unicode 与中文互转', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label for="uniPlain">原文</label>
          <textarea id="uniPlain" class="textarea-sm" placeholder="你好世界"></textarea>
        </div>
        <div class="col">
          <label for="uniEncoded">Unicode</label>
          <textarea id="uniEncoded" class="textarea-sm" placeholder="\\u4f60\\u597d\\u4e16\\u754c"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button type="button" class="btn btn-primary" onclick="uniEncode()">编码 →</button>
        <button type="button" class="btn btn-primary" onclick="uniDecode()">← 解码</button>
      </div>
    </div>`},
  { id:'jwt', group:'编码与解码', icon:'J', name:'JWT 解析', desc:'只解码 Header 和 Payload，不验证签名', html:`
    <div class="card">
      <label for="jwtIn">输入 JWT Token</label>
      <textarea id="jwtIn" spellcheck="false" autocomplete="off" class="textarea-sm" placeholder="eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.xxx" oninput="jwtParse()"></textarea>
      <div class="row outputs">
        <div class="col">
          <span class="field-label">Header</span>
          <div class="output-area" id="jwtHeader"></div>
        </div>
        <div class="col">
          <span class="field-label">Payload</span>
          <div class="output-area" id="jwtPayload"></div>
        </div>
      </div>
    </div>`},

  // --- 加密与哈希 ---
  { id:'hash', group:'加密与哈希', icon:'#', name:'哈希生成', desc:'MD5 / SHA-1 / SHA-256 / SHA-512', html:`
    <div class="card">
      <label for="hashIn">输入文本</label>
      <textarea id="hashIn" class="textarea-sm" placeholder="Hello World" oninput="debounceHash()"></textarea>
      <div class="hash-results">
        <span class="field-label">MD5</span><div class="output-area" id="hashMd5"></div>
        <span class="field-label">SHA-1</span><div class="output-area" id="hashSha1"></div>
        <span class="field-label">SHA-256</span><div class="output-area" id="hashSha256"></div>
        <span class="field-label">SHA-512</span><div class="output-area" id="hashSha512"></div>
      </div>
    </div>`},

  // --- 文本处理 ---
  { id:'regex', group:'文本处理', icon:'.*', name:'正则表达式测试', desc:'实时匹配高亮与分组捕获', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px">
        <label for="regexPattern" style="margin:0;white-space:nowrap">正则表达式</label>
        <span>/</span>
        <input type="text" id="regexPattern" placeholder="\\d+" style="flex:1" oninput="regexTest()">
        <span>/</span>
        <input type="text" id="regexFlags" aria-label="正则修饰符" value="g" style="width:50px" oninput="regexTest()">
      </div>
      <label for="regexText">测试文本</label>
      <textarea id="regexText" class="textarea-sm" oninput="regexTest()" placeholder="Hello 123 World 456"></textarea>
      <div class="row outputs">
        <div class="col">
          <span class="field-label">匹配结果</span>
          <div class="output-area" id="regexResult"></div>
        </div>
        <div class="col">
          <span class="field-label">匹配详情</span>
          <div class="output-area" id="regexMatches"></div>
        </div>
      </div>
    </div>`},
  { id:'diff', group:'文本处理', icon:'D', name:'文本对比', desc:'对比两段文本的差异', html:`
    <div class="card">
      <div class="row">
        <div class="col">
          <label for="diffA">原始文本</label>
          <textarea id="diffA" class="textarea-lg" placeholder="原始文本"></textarea>
        </div>
        <div class="col">
          <label for="diffB">修改后文本</label>
          <textarea id="diffB" class="textarea-lg" placeholder="修改后的文本"></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button type="button" class="btn btn-primary" onclick="textDiff()">对比</button>
      </div>
      <span class="field-label">差异结果</span>
      <div class="output-area" id="diffOut" style="white-space:pre;padding:0"></div>
    </div>`},
  { id:'case-conv', group:'文本处理', icon:'Aa', name:'大小写转换', desc:'camelCase / snake_case / UPPER 等', html:`
    <div class="card">
      <label for="caseIn">输入文本</label>
      <input type="text" id="caseIn" placeholder="hello world / helloWorld / hello_world" oninput="caseConvert()">
      <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px">
        <div><span class="field-label">camelCase</span><button type="button" class="output-area" aria-label="复制 camelCase" id="caseCamel" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></button></div>
        <div><span class="field-label">PascalCase</span><button type="button" class="output-area" aria-label="复制 PascalCase" id="casePascal" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></button></div>
        <div><span class="field-label">snake_case</span><button type="button" class="output-area" aria-label="复制 snake_case" id="caseSnake" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></button></div>
        <div><span class="field-label">UPPER_SNAKE</span><button type="button" class="output-area" aria-label="复制 UPPER_SNAKE" id="caseUpper" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></button></div>
        <div><span class="field-label">kebab-case</span><button type="button" class="output-area" aria-label="复制 kebab-case" id="caseKebab" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></button></div>
        <div><span class="field-label">UPPER CASE</span><button type="button" class="output-area" aria-label="复制 UPPER CASE" id="caseUpperAll" style="min-height:auto;padding:8px 12px;cursor:pointer" onclick="copyText(this.textContent)"></button></div>
      </div>
    </div>`},
  { id:'text-tools', group:'文本处理', icon:'T', name:'文本统计与处理', desc:'去重 / 排序 / 统计字数行数', html:`
    <div class="card">
      <label for="ttIn">输入文本</label>
      <textarea id="ttIn" class="textarea-lg" placeholder="每行一个条目..." oninput="textStats()"></textarea>
      <div class="btn-group" style="margin-top:12px">
        <button type="button" class="btn" onclick="ttSort()">排序</button>
        <button type="button" class="btn" onclick="ttDedup()">去重</button>
        <button type="button" class="btn" onclick="ttReverse()">反转</button>
        <button type="button" class="btn" onclick="ttTrim()">去空行</button>
        <button type="button" class="btn" onclick="ttShuffle()">打乱</button>
        <button type="button" class="btn" onclick="ttAddLineNo()">加行号</button>
      </div>
      <div class="inline-group" style="gap:20px">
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
          <label for="csvData">CSV</label>
          <textarea id="csvData" class="textarea-lg" placeholder="name,age,city\nAlice,25,Beijing\nBob,30,Shanghai"></textarea>
        </div>
        <div class="col">
          <label for="csvJson">JSON</label>
          <textarea id="csvJson" class="textarea-lg" placeholder='[{"name":"Alice","age":"25","city":"Beijing"}]'></textarea>
        </div>
      </div>
      <div class="btn-group" style="margin-top:12px">
        <button type="button" class="btn btn-primary" onclick="csvToJson()">CSV → JSON</button>
        <button type="button" class="btn btn-primary" onclick="jsonToCsv()">JSON → CSV</button>
      </div>
    </div>`},

  // --- 数据生成 ---
  { id:'uuid', group:'数据生成', icon:'U', name:'UUID / ULID 生成', desc:'生成随机 UUID v4 和 ULID', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px">
        <label for="uuidCount" style="margin:0">生成数量</label>
        <input type="number" id="uuidCount" value="5" style="width:80px" min="1" max="100">
        <button type="button" class="btn btn-primary" onclick="genUuid()">生成 UUID</button>
        <button type="button" class="btn btn-primary" onclick="genUlid()">生成 ULID</button>
        <button type="button" class="btn" onclick="copyOutput('uuidOut')">复制</button>
      </div>
      <div class="output-area" id="uuidOut"></div>
    </div>`},
  { id:'password', group:'数据生成', icon:'*', name:'密码生成器', desc:'生成随机强密码', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px;flex-wrap:wrap">
        <label for="pwdLen" style="margin:0">长度</label>
        <input type="number" id="pwdLen" value="16" style="width:70px" min="4" max="128">
        <label style="margin:0"><input type="checkbox" id="pwdUpper" checked> 大写</label>
        <label style="margin:0"><input type="checkbox" id="pwdLower" checked> 小写</label>
        <label style="margin:0"><input type="checkbox" id="pwdDigit" checked> 数字</label>
        <label style="margin:0"><input type="checkbox" id="pwdSymbol" checked> 符号</label>
        <label for="pwdCount" style="margin:0">数量</label>
        <input type="number" id="pwdCount" value="5" style="width:70px" min="1" max="50">
        <button type="button" class="btn btn-primary" onclick="genPwd()">生成</button>
        <button type="button" class="btn" onclick="copyOutput('pwdOut')">复制</button>
      </div>
      <div class="output-area" id="pwdOut" role="region" aria-label="生成的密码"></div>
    </div>`},
  { id:'lorem', group:'数据生成', icon:'L', name:'Lorem Ipsum', desc:'生成占位文本', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px">
        <label for="loremCount" style="margin:0">段落数</label>
        <input type="number" id="loremCount" value="3" style="width:70px" min="1" max="20">
        <button type="button" class="btn btn-primary" onclick="genLorem()">生成</button>
        <button type="button" class="btn" onclick="copyOutput('loremOut')">复制</button>
      </div>
      <div class="output-area" id="loremOut"></div>
    </div>`},

  // --- 颜色工具 ---
  { id:'color', group:'颜色工具', icon:'C', name:'颜色转换', desc:'HEX / RGB / HSL 颜色互转', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:16px">
        <input type="color" id="colorPicker" aria-label="选择颜色" value="#4f46e5" onchange="colorFromPicker()" style="width:48px;height:48px;border:1px solid var(--border);border-radius:var(--radius);cursor:pointer;padding:2px">
        <div style="flex:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:12px">
          <div><label for="colorHex">HEX</label><input type="text" id="colorHex" value="#4f46e5" oninput="colorFromHex()"></div>
          <div><label for="colorRgb">RGB</label><input type="text" id="colorRgb" value="79, 70, 229" oninput="colorFromRgb()"></div>
          <div><label for="colorHsl">HSL</label><input type="text" id="colorHsl" value="243, 76%, 59%" oninput="colorFromHsl()"></div>
        </div>
      </div>
    </div>`},

  // --- 时间与数字 ---
  { id:'timestamp', group:'时间与数字', icon:'T', name:'时间戳转换', desc:'Unix 时间戳与日期互转', html:`
    <div class="card">
      <div class="inline-group" style="margin-bottom:12px">
        <span class="field-label" style="margin:0">当前时间戳</span>
        <span class="result-box" id="tsNow"></span>
        <button type="button" class="btn" onclick="copyText(document.getElementById('tsNow').textContent)">复制</button>
      </div>
      <div class="row" style="margin-top:12px">
        <div class="col">
          <label for="tsStamp">时间戳 (秒/毫秒)</label>
          <input type="text" id="tsStamp" placeholder="1700000000" oninput="tsToDate()">
          <span class="field-label" style="margin-top:8px">结果</span>
          <div class="output-area" id="tsDateOut" style="min-height:auto;padding:8px 12px"></div>
        </div>
        <div class="col">
          <label for="tsDate">日期时间</label>
          <input type="text" id="tsDate" placeholder="2024-01-01 12:00:00" oninput="dateToTs()">
          <span class="field-label" style="margin-top:8px">结果</span>
          <div class="output-area" id="tsStampOut" style="min-height:auto;padding:8px 12px"></div>
        </div>
      </div>
    </div>`},
  { id:'radix', group:'时间与数字', icon:'0x', name:'进制转换', desc:'2 / 8 / 10 / 16 进制互转', html:`
    <div class="card">
      <div class="row">
        <div class="col"><label for="radixDec">十进制</label><input type="text" id="radixDec" placeholder="255" oninput="radixConv('dec')"></div>
        <div class="col"><label for="radixBin">二进制</label><input type="text" id="radixBin" placeholder="11111111" oninput="radixConv('bin')"></div>
        <div class="col"><label for="radixOct">八进制</label><input type="text" id="radixOct" placeholder="377" oninput="radixConv('oct')"></div>
        <div class="col"><label for="radixHex">十六进制</label><input type="text" id="radixHex" placeholder="FF" oninput="radixConv('hex')"></div>
      </div>
    </div>`},
  { id:'cron', group:'时间与数字', icon:'*', name:'Cron 表达式', desc:'Cron 表达式解析与说明', html:`
    <div class="card">
      <span class="field-label">输入 Cron 表达式</span>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:12px">
        <div class="cron-part"><input type="text" id="cron0" value="0" oninput="cronParse()"><label for="cron0">分</label></div>
        <div class="cron-part"><input type="text" id="cron1" value="*" oninput="cronParse()"><label for="cron1">时</label></div>
        <div class="cron-part"><input type="text" id="cron2" value="*" oninput="cronParse()"><label for="cron2">日</label></div>
        <div class="cron-part"><input type="text" id="cron3" value="*" oninput="cronParse()"><label for="cron3">月</label></div>
        <div class="cron-part"><input type="text" id="cron4" value="*" oninput="cronParse()"><label for="cron4">周</label></div>
      </div>
      <div class="inline-group" style="margin-bottom:12px;gap:4px">
        <span class="tag">常用:</span>
        <button type="button" class="btn" onclick="setCron('0 * * * *')">每小时</button>
        <button type="button" class="btn" onclick="setCron('0 0 * * *')">每天 0 点</button>
        <button type="button" class="btn" onclick="setCron('0 9 * * 1')">每周一 9 点</button>
        <button type="button" class="btn" onclick="setCron('0 0 1 * *')">每月 1 号</button>
        <button type="button" class="btn" onclick="setCron('*/5 * * * *')">每 5 分钟</button>
        <button type="button" class="btn" onclick="setCron('0 9,18 * * *')">每天 9 和 18 点</button>
      </div>
      <span class="field-label">表达式含义</span>
      <div class="output-area" id="cronOut" style="min-height:auto;padding:8px 12px"></div>
    </div>`},
  { id:'byte-conv', group:'时间与数字', icon:'B', name:'字节单位换算', desc:'KB / MB / GB / TB 互相换算', html:`
    <div class="card">
      <div class="row">
        <div class="col"><label for="byteB">字节 (B)</label><input type="text" id="byteB" oninput="byteConv('B')"></div>
        <div class="col"><label for="byteKB">KB</label><input type="text" id="byteKB" oninput="byteConv('KB')"></div>
        <div class="col"><label for="byteMB">MB</label><input type="text" id="byteMB" oninput="byteConv('MB')"></div>
        <div class="col"><label for="byteGB">GB</label><input type="text" id="byteGB" oninput="byteConv('GB')"></div>
        <div class="col"><label for="byteTB">TB</label><input type="text" id="byteTB" oninput="byteConv('TB')"></div>
      </div>
    </div>`},

  // --- 网络与 API ---
  { id:'http-status', group:'网络与 API', icon:'H', name:'HTTP 状态码', desc:'HTTP 状态码速查表', html:`
    <div class="card">
      <div class="sidebar-search" style="padding:0 0 12px"><input type="text" id="httpSearch" aria-label="搜索 HTTP 状态码或描述" placeholder="搜索状态码或描述..." oninput="httpFilter()"></div>
      <div class="table-wrap" role="region" aria-label="HTTP 状态码表" tabindex="0" id="httpTable"></div>
    </div>`},
  { id:'url-parse', group:'网络与 API', icon:'U', name:'URL 参数解析', desc:'解析 URL 的各个组成部分', html:`
    <div class="card">
      <label for="urlIn">输入 URL</label>
      <input type="text" id="urlIn" placeholder="https://example.com:8080/path?key=value&amp;foo=bar#hash" oninput="urlParse()">
      <div style="margin-top:12px" id="urlParts"></div>
    </div>`},
  { id:'ua-parse', group:'网络与 API', icon:'U', name:'User-Agent 解析', desc:'解析浏览器 User-Agent 信息', html:`
    <div class="card">
      <label for="uaIn">输入 User-Agent</label>
      <textarea id="uaIn" class="textarea-sm" oninput="uaParse()"></textarea>
      <div class="btn-group" style="margin-top:8px"><button type="button" class="btn" onclick="document.getElementById('uaIn').value=navigator.userAgent;uaParse()">使用当前浏览器 UA</button></div>
      <div id="uaResult" style="margin-top:8px"></div>
    </div>`},

  // --- 图片工具 ---
  { id:'img-base64', group:'图片工具', icon:'I', name:'图片转 Base64', desc:'图片文件转 Base64 编码', html:`
    <div class="card media-tool">
      <div class="media-controls">
        <label for="imgFile">选择图片</label>
        <input id="imgFile" type="file" accept="image/*" onchange="imgToBase64(event)" style="margin-bottom:12px">
        <label for="imgB64Out">Base64 结果</label>
        <textarea id="imgB64Out" class="textarea-lg" readonly></textarea>
        <div class="btn-group" style="margin-top:8px">
          <button type="button" class="btn" onclick="copyOutput('imgB64Out')">复制</button>
        </div>
      </div>
      <div class="media-preview" id="imgPreview"></div>
    </div>`},
  { id:'qrcode', group:'图片工具', icon:'Q', name:'二维码生成', desc:'在浏览器本地将文字或网址转成二维码', html:`
    <div class="card media-tool">
      <div class="media-controls">
        <label for="qrIn">输入内容</label>
        <textarea id="qrIn" oninput="document.getElementById('qrOut').replaceChildren()" class="textarea-sm" placeholder="https://example.com"></textarea>
        <div class="btn-group" style="margin-top:8px">
          <button type="button" class="btn btn-primary" onclick="genQr()">生成二维码</button>
          <button type="button" class="btn" onclick="document.getElementById('qrOut').innerHTML='';document.getElementById('qrIn').value=''">清空</button>
        </div>
      </div>
      <div class="media-preview" id="qrOut" role="status"></div>
    </div>`},
  { id:'img-compose', group:'图片工具', icon:'+', name:'图片拼图', desc:'底图与附加图叠加合成，可调位置和大小', html:`
    <div class="card media-tool">
      <div class="media-controls">
        <div class="row">
          <div class="col">
            <label for="baseFile">底图（铺满）</label>
            <input id="baseFile" type="file" accept="image/*" onchange="composeLoadBase(event)">
          </div>
          <div class="col">
            <label for="overlayFile">附加图（叠加）</label>
            <input id="overlayFile" type="file" accept="image/*" onchange="composeLoadOverlay(event)">
          </div>
        </div>
        <div class="row" style="margin-top:12px">
          <div class="col"><label for="composeScale">缩放比例</label><input type="range" id="composeScale" min="5" max="200" value="100" oninput="composeRedraw()"></div>
          <div class="col"><span class="field-label">数值</span><span id="composeScaleVal" style="font-family:var(--mono);font-size:.85rem">100%</span></div>
        </div>
        <div class="row" style="margin-top:8px">
          <div class="col"><label for="composeX">X 偏移 (px)</label><input type="number" id="composeX" value="0" oninput="composeRedraw()" step="1"></div>
          <div class="col"><label for="composeY">Y 偏移 (px)</label><input type="number" id="composeY" value="0" oninput="composeRedraw()" step="1"></div>
        </div>
        <div class="btn-group" style="margin-top:12px">
          <button type="button" class="btn btn-primary" onclick="composeDownload()">导出合成图</button>
          <button type="button" class="btn" onclick="composeReset()">重置</button>
        </div>
      </div>
      <div class="media-preview">
        <canvas id="composeCanvas" role="img" aria-label="拼图预览" style="display:none; max-width:100%; border:2px solid var(--border); border-radius:4px"></canvas>
        <div id="composePlaceholder" style="padding:60px 20px; color:var(--text2); font-size:.85rem; border:2px dashed var(--border); border-radius:4px">请选择底图</div>
      </div>
    </div>`},
];
