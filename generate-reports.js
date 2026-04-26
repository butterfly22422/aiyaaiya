const fs = require("fs");
const path = require("path");

const rootDir = __dirname;
const sourcePath = path.join(rootDir, "HLTI_16型结算页面内容母版.md");
const webSourcePath = path.join(rootDir, "index.html");
const reportDir = path.join(rootDir, "reports");

const CODES = [
  "RCLS", "RCLD", "RCAS", "RCAD",
  "RILS", "RILD", "RIAS", "RIAD",
  "ECLS", "ECLD", "ECAS", "ECAD",
  "EILS", "EILD", "EIAS", "EIAD"
];

const dimensionText = {
  R: {
    title: "R 现实风险雷达",
    axis: "资产与欲求",
    body: "你会优先确认钱、责任、资源和风险是否可控。对你来说，现实条件不是俗气，而是关系能否长期运行的地基。",
    partner: "和你谈钱、家庭责任或重大计划时，最好先把事实、预算、风险和底线说清楚。"
  },
  E: {
    title: "E 情感意义雷达",
    axis: "资产与欲求",
    body: "你会优先确认这件事里人有没有被理解、被看见、被站在同一边。现实当然重要，但情感意义会先进入你的判断系统。",
    partner: "和你谈现实问题时，不能只给方案，也要先承认你的感受和这件事对关系的意义。"
  },
  C: {
    title: "C 共同体生态",
    axis: "边界与生态",
    body: "你更容易把伴侣、原生家庭、资源、人情和长期秩序看成一张网。你擅长经营整体，也容易把太多人的期待放进自己的责任范围。",
    partner: "和你讨论家庭边界时，不要只说“这是我的事”，也要说明这个决定如何保护你们共同的生活。"
  },
  I: {
    title: "I 主权边界",
    axis: "边界与生态",
    body: "你需要亲密，但不喜欢亲密变成互相吞没。关系越重要，你越需要保留清晰边界、独立空间和可自我决定的余地。",
    partner: "靠近你时要尊重许可感。不要用爱、家人或责任逼你交出边界。"
  },
  L: {
    title: "L 逻辑修复",
    axis: "危机与连接",
    body: "关系出现裂缝时，你会先寻找事实、原因、责任和解决方案。你相信问题被说清楚，情绪才有真正的落点。",
    partner: "和你吵架后，复盘、承认问题、给出改进计划，会比空泛安慰更容易让你放下。"
  },
  A: {
    title: "A 连接修复",
    axis: "危机与连接",
    body: "关系出现裂缝时，你会先确认连接还在不在。你相信人先被接住，问题才有机会真正被解决。",
    partner: "和你吵架后，不要只讲道理。先表达在乎、先恢复连接，你才更愿意继续谈问题。"
  },
  S: {
    title: "S 稳态守护",
    axis: "演化与终局",
    body: "你重视长期、稳定、确定和可依赖。对你来说，能一起把日子过稳，本身就是关系里很高级的能力。",
    partner: "推进变化前，需要让你看到安全垫、节奏和退路。你不是拒绝成长，而是不想拿关系基本盘去冒险。"
  },
  D: {
    title: "D 共同演化",
    axis: "演化与终局",
    body: "你需要关系持续带来新经验、新身份和新可能。长期关系如果只剩维持，你会感到生命力下降。",
    partner: "稳定不能只靠重复。你需要共同目标、共同体验和共同升级，来确认关系还在生长。"
  }
};

const conflictScripts = {
  LI: {
    title: "退回理性堡垒",
    body: "你越受伤，越会先把自己收回逻辑和边界里。外表看起来冷静，内在其实是在避免失控。",
    warning: "高危时容易演变成冷处理、防御和“我先不说了”。对方若是连接型，会把你的冷静理解成撤离。"
  },
  LC: {
    title: "接管局面",
    body: "冲突一出现，你会想把事实、责任、秩序和解决方案重新排好。你不是不在乎人，而是觉得局面先稳住，情绪才不会继续扩大。",
    warning: "高危时容易从解决问题滑向管理对方。对方会觉得自己不是被理解，而是被安排。"
  },
  AI: {
    title: "想靠近但怕被吞没",
    body: "你需要被回应，也需要保留边界。你会希望对方看见你的感受，但又不希望对方用靠近来控制你。",
    warning: "高危时容易出现忽近忽远：一边想确认爱，一边又害怕对方越界。"
  },
  AC: {
    title: "追问连接",
    body: "你会主动靠近、解释、修复和照顾关系氛围。你最怕的不是吵架，而是连接断掉后没人回来。",
    warning: "高危时容易形成追问-退缩循环：你越想谈，对方越退；对方越退，你越焦虑。"
  }
};

const growthByFourthLetter = {
  S: "你的关系修复要从“稳定里有回应”开始。稳定不是沉默忍耐，而是双方都知道怎样让关系回到可依赖状态。",
  D: "你的关系修复要从“变化里有落点”开始。成长不是持续折腾，而是把新经验变成共同目标，而不是单方面推动。"
};

function normalizeText(text) {
  return String(text || "")
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

function escapeHtml(text) {
  return normalizeText(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function paragraphs(text) {
  const clean = normalizeText(text);
  if (!clean) return "";
  return clean
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

function getField(block, label, stopLabels = []) {
  const start = block.indexOf(label);
  if (start === -1) return "";
  const from = start + label.length;
  let end = block.length;
  for (const stop of stopLabels) {
    const marker = "\n\n" + stop;
    const index = block.indexOf(marker, from);
    if (index !== -1 && index < end) end = index;
  }
  return normalizeText(block.slice(from, end));
}

function extractMatch(text) {
  const match = normalizeText(text).match(/^([A-Z]{4})\s+([^。]+)。/);
  if (!match) return { code: "", name: "", text: normalizeText(text) };
  return {
    code: match[1],
    name: match[2],
    text: normalizeText(text).slice(match[0].length).trim()
  };
}

function parseSource() {
  const md = fs.readFileSync(sourcePath, "utf8").replace(/\r/g, "");
  const matches = [...md.matchAll(/^###\s+([A-Z]{4})\s+(.+)$/gm)]
    .filter((match) => CODES.includes(match[1]));
  const reports = {};

  for (let i = 0; i < matches.length; i += 1) {
    const match = matches[i];
    const code = match[1];
    const name = match[2].trim();
    const start = match.index + match[0].length;
    const nextType = matches[i + 1] ? matches[i + 1].index : md.length;
    const nextMajor = md.indexOf("\n## ", start);
    const end = nextMajor !== -1 && nextMajor < nextType ? nextMajor : nextType;
    const block = md.slice(start, end);
    const bestRaw = getField(block, "为什么会被 TA 吸引：", ["高危人格："]);
    const worstRaw = getField(block, "危险性在哪里：", ["成长建议："]);
    const best = extractMatch(bestRaw);
    const worst = extractMatch(worstRaw);

    reports[code] = {
      code,
      name,
      oneliner: getField(block, "一句话判词：", ["底层代码："]),
      codeSummary: getField(block, "底层代码：", ["底层画像："]),
      portrait: getField(block, "底层画像：", ["生存策略："]),
      strategy: getField(block, "生存策略：", ["致命盲点结论："]),
      blindConclusion: getField(block, "致命盲点结论：", ["深层盲点展开："]),
      blindDepth: getField(block, "深层盲点展开：", ["天选之人："]),
      bestCode: best.code,
      bestName: best.name,
      bestWhy: best.text,
      worstCode: worst.code,
      worstName: worst.name,
      worstDanger: worst.text,
      growth: getField(block, "成长建议：", ["结尾判词："]),
      closing: getField(block, "结尾判词：")
    };
  }

  const missing = CODES.filter((code) => !reports[code]);
  if (missing.length) {
    throw new Error(`母版文档缺少这些人格段落：${missing.join(", ")}`);
  }
  return reports;
}

function readWebsitePersonalities() {
  const html = fs.readFileSync(webSourcePath, "utf8");
  const match = html.match(/const personalities = (\{[\s\S]*?\n\});/);
  if (!match) {
    throw new Error("index.html 中没有找到 personalities 数据");
  }
  return Function(`return (${match[1]});`)();
}

function applyWebsiteContent(reports) {
  const personalities = readWebsitePersonalities();
  for (const code of CODES) {
    const source = personalities[code];
    const report = reports[code];
    if (!source || !report) continue;
    report.name = source.name;
    report.oneliner = source.oneliner;
    report.portrait = source.desc;
    report.blindConclusion = source.blind;
    report.bestCode = source.best;
    report.bestName = personalities[source.best] ? personalities[source.best].name : report.bestName;
    report.worstCode = source.worst;
    report.worstName = personalities[source.worst] ? personalities[source.worst].name : report.worstName;
  }
}

function renderDimensionCards(code) {
  const opposite = { R: "E", E: "R", C: "I", I: "C", L: "A", A: "L", S: "D", D: "S" };
  const pairLabel = {
    R: ["R 现实", "E 体验"],
    E: ["E 体验", "R 现实"],
    C: ["C 融合", "I 独立"],
    I: ["I 独立", "C 融合"],
    L: ["L 逻辑", "A 连接"],
    A: ["A 连接", "L 逻辑"],
    S: ["S 稳定", "D 进化"],
    D: ["D 进化", "S 稳定"]
  };
  return code
    .split("")
    .map((letter) => {
      const dim = dimensionText[letter];
      const other = opposite[letter];
      const labels = pairLabel[letter];
      return `
        <div class="axis-card" data-left="${escapeHtml(letter)}" data-right="${escapeHtml(other)}">
          <div class="axis-letter">${escapeHtml(letter)}</div>
          <div>
            <div class="axis-title">${escapeHtml(dim.title)}</div>
            <div class="axis-meta">${escapeHtml(dim.axis)}</div>
            <div class="axis-score">
              <div class="axis-score-labels"><span>${escapeHtml(labels[0])}</span><span>${escapeHtml(labels[1])}</span></div>
              <div class="axis-score-bar"><div class="axis-score-fill"></div></div>
              <div class="axis-score-percent"></div>
            </div>
            <p>${escapeHtml(dim.body)}</p>
          </div>
        </div>`;
    })
    .join("");
}

function renderPartnerManual(code) {
  const letters = code.split("");
  const items = [
    { title: "谈钱和风险", body: dimensionText[letters[0]].partner },
    { title: "谈家庭和边界", body: dimensionText[letters[1]].partner },
    { title: "吵架和修复", body: dimensionText[letters[2]].partner },
    { title: "长期计划", body: dimensionText[letters[3]].partner }
  ];
  return items.map((item) => `
    <div class="manual-item">
      <div class="manual-title">${escapeHtml(item.title)}</div>
      <p>${escapeHtml(item.body)}</p>
    </div>`).join("");
}

function renderConnectionMode(code) {
  const repairLetter = code[2];
  const boundaryLetter = code[1];
  const connection = repairLetter === "L"
    ? "你在关系裂缝里会先寻找事实、原因和解决方案。这个模式并不是冷漠，而是你需要把事情放回可理解的结构里，情绪才有地方落下。"
    : "你在关系裂缝里会先寻找连接、回应和被接住的感觉。这个模式并不是矫情，而是你需要确认关系还在，才有力气继续谈问题。";
  const boundary = boundaryLetter === "I"
    ? "同时，你对边界非常敏感。别人越急着进入你的世界，你越需要确认自己还有选择权。"
    : "同时，你会自然地把关系放进共同体里处理。你不只关心两个人当下的感受，也关心整个系统能不能维持秩序。";
  return `<p>${escapeHtml(connection)}</p><p>${escapeHtml(boundary)}</p>`;
}

function renderConflictScript(code) {
  const key = code[2] + code[1];
  const script = conflictScripts[key];
  return `
    <div class="script-card">
      <div class="script-title">${escapeHtml(script.title)}</div>
      <p>${escapeHtml(script.body)}</p>
      <p><strong>冲突预警：</strong>${escapeHtml(script.warning)}</p>
      <p><strong>修复方向：</strong>${escapeHtml(growthByFourthLetter[code[3]])}</p>
    </div>`;
}

function renderBestSection(report, allReports) {
  const best = allReports[report.bestCode];
  const key = "真正互补不等于自动合拍。你们要练习把差异翻译成各自想保护的东西：一个人可能在保护现实，一个人在保护感受；一个人在保护边界，一个人在保护连接。";
  return `
    <div class="match-heading best">
      <span>天选之人</span>
      <strong>${escapeHtml(report.bestName)} ${escapeHtml(report.bestCode)}</strong>
    </div>
    <h3>为什么你会被 TA 吸引</h3>
    ${paragraphs(report.bestWhy)}
    <h3>TA 的人格解析</h3>
    ${paragraphs(best ? best.portrait : "")}
    <h3>相处关键</h3>
    <p>${escapeHtml(key)}</p>`;
}

function renderWorstSection(report, allReports) {
  const worst = allReports[report.worstCode];
  const signal = "早期信号是：你发现自己一直在解释、证明、等待或消耗，却很少真的变得更安心。遇到这种状态，不要急着判定谁对谁错，先看这段关系是否长期触发你的核心防御。";
  return `
    <div class="match-heading worst">
      <span>高危人格</span>
      <strong>${escapeHtml(report.worstName)} ${escapeHtml(report.worstCode)}</strong>
    </div>
    <h3>危险性在哪里</h3>
    ${paragraphs(report.worstDanger)}
    <h3>TA 的人格解析</h3>
    ${paragraphs(worst ? worst.portrait : "")}
    <h3>早期识别信号</h3>
    <p>${escapeHtml(signal)}</p>`;
}

function moduleHtml(number, title, body) {
  return `
    <section class="module">
      <div class="module-head">
        <span>${number}</span>
        <h2>${escapeHtml(title)}</h2>
      </div>
      ${body}
    </section>`;
}

function renderReport(report, allReports) {
  const title = `HLTI 精算报告 — ${report.name}`;
  const reportHtml = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#edeae6;color:#2d3748;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;line-height:1.75}
.page{width:100%;min-height:100vh;padding:20px}
.report{width:100%;max-width:600px;margin:0 auto;background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.06);overflow:hidden}
.hero{padding:40px 30px;background:#2d3748;color:#fff;text-align:center}
.brand{font-size:13px;letter-spacing:2px;opacity:.62;margin-bottom:18px}
.hero h1{font-size:36px;line-height:1.15;margin:0 0 10px;font-weight:700;letter-spacing:6px}
.code{display:inline-flex;align-items:center;justify-content:center;padding:3px 12px;border:1px solid rgba(255,255,255,.24);border-radius:999px;font-size:13px;letter-spacing:4px;color:#dce6ee;margin-bottom:14px}
.oneliner{font-size:14px;color:#e2e8f0;font-style:italic;margin:0}
.module{padding:26px 30px;border-bottom:1px solid #f0eeeb}
.module-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.module-head span{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:#6b7b8d;color:#fff;font-size:12px;font-weight:700;flex:0 0 auto}
.module h2{font-size:20px;line-height:1.3;margin:0;color:#2d3748}
.module h3{font-size:15px;margin:18px 0 6px;color:#6b7b8d}
.module p{font-size:14px;margin:0 0 10px;color:#4a5568}
.axis-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}
.axis-card{display:grid;grid-template-columns:34px 1fr;gap:10px;padding:12px;background:#f7f6f4;border:1px solid #e2e0dc;border-radius:8px}
.axis-letter{width:34px;height:34px;border-radius:8px;background:#2d3748;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800}
.axis-title{font-weight:800;color:#2d3748;font-size:13px}
.axis-meta{font-size:12px;color:#8fa3b8;margin-bottom:5px}
.axis-card p{font-size:13px;line-height:1.65;margin-bottom:0}
.axis-score{margin:8px 0 8px}
.axis-score[hidden]{display:none}
.axis-score-labels{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:#718096;margin-bottom:4px}
.axis-score-labels span{white-space:nowrap}
.axis-score-bar{height:10px;background:#e2e0dc;border-radius:999px;overflow:hidden}
.axis-score-fill{height:100%;width:0;background:linear-gradient(90deg,#6b7b8d,#8fa3b8)}
.axis-score-percent{font-size:12px;color:#4a5568;margin-top:4px;font-variant-numeric:tabular-nums}
@media (max-width:520px){.axis-grid{grid-template-columns:1fr}.axis-card{grid-template-columns:34px 1fr}}
.script-card{padding:16px;background:#f7f6f4;border-left:3px solid #6b7b8d;border-radius:8px}
.script-title{font-weight:800;margin-bottom:6px;color:#2d3748}
.manual-list{display:grid;gap:10px}
.manual-item{padding:14px;border:1px solid #e2e0dc;border-radius:8px;background:#fff}
.manual-title{font-weight:800;font-size:14px;color:#2d3748;margin-bottom:4px}
.match-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;padding:12px 14px;border-radius:8px}
.match-heading span{font-size:12px;font-weight:800}
.match-heading strong{font-size:15px}
.match-heading.best{background:#e6f4ea;color:#38a169}
.match-heading.worst{background:#fde8e8;color:#c53030}
.closing{padding:34px 30px;background:#2d3748;color:#fff;text-align:center}
.closing h2{font-size:24px;margin:0 0 10px}
.closing p{font-size:15px;color:#f7f6f4;margin:0 0 18px}
.qr{width:128px;height:128px;border-radius:10px;background:#fff;padding:8px;object-fit:contain;margin:0 auto 10px;display:block}
.footer-note{font-size:12px;color:#cbd5e0}
a{color:inherit}
</style>
</head>
<body>
<main class="page">
  <article class="report">
    <header class="hero">
      <div class="brand">HLTI 婚恋底层逻辑精算报告</div>
      <h1>${escapeHtml(report.name)}</h1>
      <div class="code">${escapeHtml(report.code)}</div>
      <p class="oneliner">${escapeHtml(report.oneliner)}</p>
    </header>

    ${moduleHtml("01", "你的关系操作系统", `
      ${paragraphs(report.portrait)}
      ${paragraphs(report.strategy)}
      <div class="axis-grid">${renderDimensionCards(report.code)}</div>
    `)}

    ${moduleHtml("02", "你的依恋与连接模式", `
      ${renderConnectionMode(report.code)}
      <p><strong>专业翻译：</strong>这里借用 EFT / 依恋视角，但不把你诊断成某种类型。它描述的是你在压力下会先修复事实，还是先修复连接。</p>
    `)}

    ${moduleHtml("03", "你的典型冲突剧本", `
      ${renderConflictScript(report.code)}
      <p><strong>关系预警：</strong>如果冲突里反复出现批评、防御、轻蔑或冷处理，问题就已经不只是某件事，而是你们的修复系统失灵了。</p>
    `)}

    ${moduleHtml("04", "你的亲密关系盲区", `
      <h3>致命盲点结论</h3>
      ${paragraphs(report.blindConclusion)}
      <h3>深层盲点展开</h3>
      ${paragraphs(report.blindDepth)}
    `)}

    ${moduleHtml("05", "你的伴侣使用说明", `
      <div class="manual-list">${renderPartnerManual(report.code)}</div>
      <p><strong>共同压力提醒：</strong>钱、父母、异地、失业、育儿和照料都不是单人事件。真正成熟的关系，要把压力变成两个人共同识别、共同分担、共同修复的任务。</p>
    `)}

    ${moduleHtml("06", "最适配人格深度解析", renderBestSection(report, allReports))}

    ${moduleHtml("07", "高危人格避雷图谱", renderWorstSection(report, allReports))}

    <section class="closing">
      <h2>关系回响</h2>
      ${paragraphs(report.closing)}
      <img class="qr" src="qrcode.png" alt="HLTI 测试二维码">
      <div class="footer-note">扫码测你的婚恋底层代码</div>
    </section>
  </article>
</main>
<script>
(function(){
  const params = new URLSearchParams(window.location.search);
  document.querySelectorAll(".axis-card").forEach(card => {
    const left = card.dataset.left;
    const right = card.dataset.right;
    if (!left || !right) return;
    const score = card.querySelector(".axis-score");
    if (!params.has(left) && !params.has(right)) {
      if (score) score.hidden = true;
      return;
    }
    const leftValue = Number(params.get(left) || 0);
    const rightValue = Number(params.get(right) || 0);
    const total = leftValue + rightValue || 1;
    const pct = Math.max(0, Math.min(100, Math.round(leftValue / total * 100)));
    const fill = card.querySelector(".axis-score-fill");
    const percent = card.querySelector(".axis-score-percent");
    if (fill) fill.style.width = pct + "%";
    if (percent) percent.textContent = pct + "% / " + (100 - pct) + "%";
  });
})();
</script>
</body>
</html>`;
  return reportHtml.trim().replace(/[ \t]+$/gm, "") + "\n";
}

function main() {
  fs.mkdirSync(reportDir, { recursive: true });
  const reports = parseSource();
  applyWebsiteContent(reports);
  for (const code of CODES) {
    const report = reports[code];
    const html = renderReport(report, reports);
    fs.writeFileSync(path.join(reportDir, `report-${code}.html`), html, "utf8");
    console.log(`OK ${code} ${report.name}`);
  }
}

main();
