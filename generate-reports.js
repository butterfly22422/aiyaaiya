const fs = require("fs");
const path = require("path");

const rootDir = __dirname;
const sourcePath = path.join(rootDir, "HLTI_16型结算页面内容母版.md");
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

function renderDimensionCards(code) {
  return code
    .split("")
    .map((letter) => {
      const dim = dimensionText[letter];
      return `
        <div class="axis-card">
          <div class="axis-letter">${escapeHtml(letter)}</div>
          <div>
            <div class="axis-title">${escapeHtml(dim.title)}</div>
            <div class="axis-meta">${escapeHtml(dim.axis)}</div>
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

function renderThirtyDayPlan(report) {
  return `
    <div class="timeline">
      <div class="step"><span>01</span><p>第 1 周：观察自己最容易被触发的场景，记录“我当时想保护什么”。</p></div>
      <div class="step"><span>02</span><p>第 2 周：把一次冲突拆成事实、感受、需求、请求四句话，避免直接进入指责或撤退。</p></div>
      <div class="step"><span>03</span><p>第 3 周：和伴侣做一次共同压力盘点，把钱、家庭、时间和成长目标放到同一张纸上谈。</p></div>
      <div class="step"><span>04</span><p>第 4 周：完成一个小型共同新体验，给关系增加新的记忆点，而不是只靠惯性维持。</p></div>
    </div>
    <div class="advice">${paragraphs(report.growth)}</div>`;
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
body{margin:0;background:#f4f0ea;color:#263238;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;line-height:1.75}
.page{width:100%;min-height:100vh;padding:18px 12px 28px}
.report{width:100%;max-width:430px;margin:0 auto;background:#fff;border:1px solid rgba(38,50,56,.1);box-shadow:0 18px 50px rgba(38,50,56,.14);overflow:hidden}
.hero{padding:30px 24px 28px;background:#263238;color:#fff}
.brand{font-size:12px;color:#9ad5c3;margin-bottom:22px}
.hero h1{font-size:40px;line-height:1.1;margin:0 0 8px;font-weight:800}
.code{display:inline-flex;align-items:center;gap:8px;padding:5px 10px;border:1px solid rgba(255,255,255,.3);border-radius:999px;font-size:12px;color:#d7ede5;margin-bottom:16px}
.oneliner{font-size:17px;color:#f4f0ea;margin:0}
.summary{padding:22px 24px;background:#fff7ed;border-bottom:1px solid #eadfd2}
.summary p{margin:0;color:#5f5146}
.module{padding:24px;border-bottom:1px solid #ece7df}
.module-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.module-head span{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#0f766e;color:#fff;font-size:12px;font-weight:800;flex:0 0 auto}
.module h2{font-size:22px;line-height:1.25;margin:0;color:#203036}
.module h3{font-size:15px;margin:18px 0 6px;color:#0f766e}
.module p{font-size:14px;margin:0 0 10px;color:#4a5560}
.axis-grid{display:grid;gap:10px;margin-top:14px}
.axis-card{display:grid;grid-template-columns:42px 1fr;gap:12px;padding:14px;background:#f8faf9;border:1px solid #e2e8e6;border-radius:8px}
.axis-letter{width:42px;height:42px;border-radius:50%;background:#263238;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800}
.axis-title{font-weight:800;color:#203036;font-size:14px}
.axis-meta{font-size:12px;color:#8a6f4d;margin-bottom:5px}
.script-card{padding:16px;background:#f8faf9;border-left:4px solid #0f766e;border-radius:8px}
.script-title{font-weight:800;margin-bottom:6px;color:#203036}
.manual-list{display:grid;gap:10px}
.manual-item{padding:14px;border:1px solid #e6e0d8;border-radius:8px;background:#fffdf9}
.manual-title{font-weight:800;font-size:14px;color:#203036;margin-bottom:4px}
.match-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;padding:12px 14px;border-radius:8px}
.match-heading span{font-size:12px;font-weight:800}
.match-heading strong{font-size:15px}
.match-heading.best{background:#e8f5ef;color:#047857}
.match-heading.worst{background:#fee2e2;color:#b91c1c}
.timeline{display:grid;gap:10px;margin-bottom:14px}
.step{display:grid;grid-template-columns:34px 1fr;gap:10px;align-items:start}
.step span{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#f59e0b;color:#fff;font-size:12px;font-weight:800}
.advice{padding:14px;background:#fff7ed;border-radius:8px;border:1px solid #eadfd2}
.closing{padding:28px 24px;background:#263238;color:#fff;text-align:center}
.closing h2{font-size:24px;margin:0 0 10px}
.closing p{font-size:15px;color:#f4f0ea;margin:0 0 18px}
.qr{width:128px;height:128px;border-radius:10px;background:#fff;padding:8px;object-fit:contain;margin:0 auto 10px;display:block}
.footer-note{font-size:12px;color:#a8c4bd}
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

    <section class="summary">
      ${paragraphs(report.codeSummary)}
    </section>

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

    ${moduleHtml("08", "30 天修复建议", renderThirtyDayPlan(report))}

    <section class="closing">
      <h2>结尾判词</h2>
      ${paragraphs(report.closing)}
      <img class="qr" src="qrcode.png" alt="HLTI 测试二维码">
      <div class="footer-note">扫码测你的婚恋底层代码</div>
    </section>
  </article>
</main>
</body>
</html>`;
  return reportHtml.trim().replace(/[ \t]+$/gm, "") + "\n";
}

function main() {
  fs.mkdirSync(reportDir, { recursive: true });
  const reports = parseSource();
  for (const code of CODES) {
    const report = reports[code];
    const html = renderReport(report, reports);
    fs.writeFileSync(path.join(reportDir, `report-${code}.html`), html, "utf8");
    console.log(`OK ${code} ${report.name}`);
  }
}

main();
