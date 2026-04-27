const fs = require("fs");
const path = require("path");

const rootDir = __dirname;
const sourcePath = path.join(rootDir, "HLTI_16型结算页面内容母版.md");
const webSourcePath = path.join(rootDir, "test.html");
const reportDir = path.join(rootDir, "reports");
const REPORT_PRODUCT_NAME = "HLTI 亲密关系操作系统报告";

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
    lens: "心理学家 Bodenmann 提出的伴侣共同应对理论（Dyadic Coping）认为，债务、住房、照料和家庭风险不只是个人压力，而是伴侣双方共同面对的系统性压力源。这个理论关注的是两个人能否一起识别压力、沟通压力、分担压力。你敏感的不是钱本身，而是压力进入关系后有没有被共同识别和共同承担。",
    partner: "和你谈钱、家庭责任或重大计划时，最好先把事实、预算、风险和底线说清楚，再谈感受和期待。"
  },
  E: {
    title: "E 情感意义雷达",
    axis: "资产与欲求",
    body: "你会优先确认这件事里人有没有被理解、被看见、被站在同一边。现实当然重要，但情感意义会先进入你的判断系统。",
    lens: "感知伴侣回应研究强调，亲密满意度很大程度来自是否感觉自己被理解、被确认、被关心；你的系统会优先扫描这些回应信号。",
    partner: "和你谈现实问题时，不能只给方案，也要先承认你的感受和这件事对关系的意义。"
  },
  C: {
    title: "C 共同体生态",
    axis: "边界与生态",
    body: "你更容易把伴侣、原生家庭、资源、人情和长期秩序看成一张网。你擅长经营整体，也容易把太多人的期待放进自己的责任范围。",
    lens: "家庭系统视角会关注边界和角色分工。你的优势是整合资源，风险是把共同体稳定误认为必须由自己一个人维持。",
    partner: "和你讨论家庭边界时，不要只说“这是我的事”，也要说明这个决定如何保护你们共同的生活。"
  },
  I: {
    title: "I 主权边界",
    axis: "边界与生态",
    body: "你需要亲密，但不喜欢亲密变成互相吞没。关系越重要，你越需要保留清晰边界、独立空间和可自我决定的余地。",
    lens: "边界清晰并不等于疏离。它更接近自我分化能力：我能和你亲近，也能保留自己的判断、节奏和心理空间。",
    partner: "靠近你时要尊重许可感。不要用爱、家人或责任逼你交出边界。"
  },
  L: {
    title: "L 逻辑修复",
    axis: "危机与连接",
    body: "关系出现裂缝时，你会先寻找事实、原因、责任和解决方案。你相信问题被说清楚，情绪才有真正的落点。压力下你更容易进入沉默、防御或撤退模式。",
    lens: "情绪聚焦疗法（EFT）由心理学家 Sue Johnson 创立，基于依恋理论，核心观点是：伴侣冲突的本质不是表面的事情之争，而是底层的依恋需求没有被回应。EFT 视角下，L 不是冷漠，而是先修复事实和结构；当问题可理解、可复盘、可调整时，你才更容易重新开放连接。Gottman 的冲突研究提醒：当你的沉默从'自我保护'滑向'冷处理'，当你的解释从'澄清事实'滑向'防御反击'，修复就会变成新的伤害。",
    partner: "和你吵架后，复盘、承认问题、给出改进计划，会比空泛安慰更容易让你放下。但请注意给你冷静空间时要约定回来的时间，否则对方会把你的沉默理解成撤离。"
  },
  A: {
    title: "A 连接修复",
    axis: "危机与连接",
    body: "关系出现裂缝时，你会先确认连接还在不在。你相信人先被接住，问题才有机会真正被解决。压力下你更容易进入追问、批评或反复确认模式。",
    lens: "Gottman 的连接邀请视角能解释你的敏感：你在意的不是一句安慰，而是对方有没有转向你、回应你、让你感到关系仍然站在一起。Gottman 的冲突研究同时提醒：当你的追问从'寻求回应'滑向'攻击人格'（你总是……你从来不……），当你的失望从'表达需求'滑向'质疑对方的态度和人品'，连接就会变成攻击。",
    partner: "和你吵架后，不要只讲道理。先表达在乎、先恢复连接，你才更愿意继续谈问题。但请注意给自己设置暂停规则，避免在激动时说出攻击对方人格的话。"
  },
  S: {
    title: "S 稳态守护",
    axis: "演化与终局",
    body: "你重视长期、稳定、确定和可依赖。对你来说，能一起把日子过稳，本身就是关系里很高级的能力。",
    lens: "稳定不是低级需求，而是关系里的安全基地。只有基本盘可依赖，很多人才能从容处理冲突、压力和长期承诺。",
    partner: "推进变化前，需要让你看到安全垫、节奏和退路。你不是拒绝成长，而是不想拿关系基本盘去冒险。"
  },
  D: {
    title: "D 共同演化",
    axis: "演化与终局",
    body: "你需要关系持续带来新经验、新身份和新可能。长期关系如果只剩维持，你会感到生命力下降。",
    lens: "心理学家 Arthur Aron 提出的自我扩张理论（Self-Expansion Theory）认为，人有一种内在动力去通过关系获得新的经验、能力和身份。D 不是不安分，而是需要关系持续打开新的能力、身份和世界。",
    partner: "稳定不能只靠重复。你需要共同目标、共同体验和共同升级，来确认关系还在生长。"
  }
};

const conflictScripts = {
  LI: {
    title: "退回理性堡垒",
    body: "你越受伤，越会先把自己收回逻辑和边界里。外表看起来冷静，内在其实是在避免失控。",
    warning: "高危时容易演变成冷处理和防御：你先沉默自保，然后用事实和理由筑墙，对方感受到的不是冷静而是撤离。",
    lens: "在 demand-withdraw 循环里，你更像 withdraw 端：退回空间是为了自保，但对方可能因此追得更急。Gottman 的冲突研究发现，冷处理（stonewalling）和防御（defensiveness）是关系崩塌的高危信号。"
  },
  LC: {
    title: "接管局面",
    body: "冲突一出现，你会想把事实、责任、秩序和解决方案重新排好。你不是不在乎人，而是觉得局面先稳住，情绪才不会继续扩大。",
    warning: "高危时容易从解决问题滑向管理对方。对方会觉得自己不是被理解，而是被安排。",
    lens: "Gottman 的冲突预警会提醒你：当复盘变成批评（criticism）、解释变成防御（defensiveness），解决问题就会滑向否定人格。你的理性是优势，但需要在修复事实之前先给对方一个情绪落点。"
  },
  AI: {
    title: "想靠近但怕被吞没",
    body: "你需要被回应，也需要保留边界。你会希望对方看见你的感受，但又不希望对方用靠近来控制你。",
    warning: "高危时容易出现忽近忽远：一边想确认爱，一边又害怕对方越界。",
    lens: "情绪聚焦疗法（EFT）认为，伴侣冲突的本质是底层依恋需求没有被回应。在你身上，这表现为连接需求和边界保护同时启动。你并不是矛盾，而是两个保护系统都在抢方向盘。"
  },
  AC: {
    title: "追问连接",
    body: "你会主动靠近、解释、修复和照顾关系氛围。你最怕的不是吵架，而是连接断掉后没人回来。",
    warning: "高危时容易形成追问-退缩循环：你越想谈，对方越退；对方越退，你越焦虑。情绪激动时容易脱口而出攻击对方人格的话。",
    lens: "在 demand-withdraw 循环里，你更像 demand 端：追问是为了恢复连接，但如果没有暂停规则，会把对方推得更远。Gottman 发现，当追问从'我需要回应'滑向'你总是……你从来不……'（criticism），关系就进入了高危区。"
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

function theoryNote(title, text) {
  return `
    <div class="theory-note">
      <strong>${escapeHtml(title)}</strong>
      <p>${escapeHtml(text)}</p>
    </div>`;
}

function infoCards(items) {
  return `
    <div class="manual-list">
      ${items.map((item) => `
        <div class="manual-item">
          <div class="manual-title">${escapeHtml(item.title)}</div>
          <p>${escapeHtml(item.body)}</p>
        </div>`).join("")}
    </div>`;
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
            <p class="axis-lens"><strong>理论视角：</strong>${escapeHtml(dim.lens)}</p>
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
  return infoCards(items);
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
  const lens = repairLetter === "L"
    ? "情绪聚焦疗法（EFT）由 Sue Johnson 基于依恋理论创立，帮助伴侣识别冲突背后的情绪循环，重建安全连接。EFT 的价值不是给你贴'回避'或'焦虑'的标签，而是看见你在压力下如何保护连接。你会先修复事实，是因为事实清楚后才更容易重新靠近。"
    : "情绪聚焦疗法（EFT）由 Sue Johnson 基于依恋理论创立，帮助伴侣识别冲突背后的情绪循环，重建安全连接。EFT 的价值不是给你贴'焦虑'或'敏感'的标签，而是看见你在压力下如何保护连接。你会先修复情绪，是因为连接恢复后才更容易继续谈事实。";
  const response = "感知伴侣回应视角提醒：真正让人安心的不是对方做了多少，而是你是否感到自己被理解、被确认、被关心。";
  return `<p>${escapeHtml(connection)}</p><p>${escapeHtml(boundary)}</p>${theoryNote("连接视角", lens)}${theoryNote("回应视角", response)}`;
}

function renderConflictScript(code) {
  const key = code[2] + code[1];
  const script = conflictScripts[key];
  return `
    <div class="script-card">
      <div class="script-title">${escapeHtml(script.title)}</div>
      <p>${escapeHtml(script.body)}</p>
      <p><strong>理论视角：</strong>${escapeHtml(script.lens)}</p>
      <p><strong>冲突预警：</strong>${escapeHtml(script.warning)}</p>
      <p><strong>修复方向：</strong>${escapeHtml(growthByFourthLetter[code[3]])}</p>
    </div>`;
}

function renderStressMap(code) {
  const letters = code.split("");
  const items = [
    {
      title: "钱与风险进入关系时",
      body: letters[0] === "R"
        ? "你需要先把金额、责任、最坏情况和可承受底线说清楚。对你来说，模糊会放大压力。"
        : "你需要先确认对方有没有站在关系这边。对你来说，数字可以再算，但态度和诚意不能缺席。"
    },
    {
      title: "家庭与照料进入关系时",
      body: letters[1] === "C"
        ? "你会自然把伴侣、父母、资源和照料责任放进同一张网里处理。你需要练习分工，而不是默认自己补位。"
        : "你会先确认小家庭边界是否被尊重。你不是不愿意帮忙，而是不希望帮助变成长期吞没。"
    },
    {
      title: "压力下如何恢复沟通",
      body: letters[2] === "L"
        ? "你更需要问题定义、责任归属和下一步方案。只要问题还悬空，你很难真正放松。"
        : "你更需要确认彼此还在同一边。只要连接感断掉，方案再漂亮也很难被你接收。"
    },
    {
      title: "长期决策如何不失衡",
      body: letters[3] === "S"
        ? "重大变化最好带着安全垫、节奏和退路推进。稳定不是拖后腿，而是让关系有恢复能力。"
        : "长期稳定里要保留共同目标和新经验。变化不是为了折腾，而是为了让关系继续长出生命力。"
    }
  ];
  return `
    ${theoryNote("共同压力视角", "心理学家 Bodenmann 提出的伴侣共同应对理论（Dyadic Coping）认为，债务、失业、异地、父母照料、疾病和育儿都不只是个人压力，而是伴侣共同面对的系统性事件。重点不是谁更辛苦，而是两个人能否共同命名压力、分担压力，并给彼此恢复空间。")}
    ${infoCards(items)}`;
}

function renderExpansionModule(code) {
  const isDevelopment = code[3] === "D";
  const items = isDevelopment
    ? [
        { title: "你的成长需求", body: "你需要关系持续打开新的经验、身份和可能性。对你来说，长期相处如果只剩维持，就会开始消耗生命力。" },
        { title: "容易被误读的地方", body: "别人可能把你理解成不安分、贪心或永远不满足，但更准确的说法是：你需要两个人一起扩张生活经验。" },
        { title: "可持续做法", body: "把新鲜感做成共同项目，而不是单方面推动。比如共同学习、共同旅行、共同经营一个目标，并定期复盘彼此是否都愿意。" }
      ]
    : [
        { title: "你的稳定需求", body: "你需要关系有可依赖的节奏、承诺和日常秩序。对你来说，能把日子过稳，本身就是高级能力。" },
        { title: "容易被误读的地方", body: "别人可能把你理解成保守或不想成长，但更准确的说法是：你不愿意用关系基本盘去换短期刺激。" },
        { title: "可持续做法", body: "在稳定里加入小剂量新经验。变化不必一次推翻生活，可以从每月一个共同体验、一个共同计划开始。" }
      ];
  return `
    ${theoryNote("自我扩张视角", "心理学家 Arthur Aron 提出的自我扩张理论（Self-Expansion Theory）认为，人有一种内在动力去通过关系获得新的经验、能力和身份。当关系能持续带来新体验时，满意度更高；当扩张停滞时，关系会变得乏味。S 偏向先保护安全基地，D 偏向先寻找共同扩张。")}
    ${infoCards(items)}`;
}

function renderCompatibilityRanking(report, allReports) {
  const myCode = report.code;
  const others = CODES.filter((c) => c !== myCode);
  const scored = others.map((code) => {
    let dims = 0;
    for (let i = 0; i < 4; i++) if (myCode[i] === code[i]) dims++;
    return { code, dims };
  });
  scored.sort((a, b) => {
    if (a.code === report.bestCode) return -1;
    if (b.code === report.bestCode) return 1;
    if (a.code === report.worstCode) return 1;
    if (b.code === report.worstCode) return -1;
    return b.dims - a.dims;
  });
  const starFull = "★";
  const starEmpty = "☆";
  const stars = (n) => starFull.repeat(n) + starEmpty.repeat(4 - n);
  const items = scored.map((item, i) => {
    const p = allReports[item.code];
    const name = p ? p.name : item.code;
    let tag = "";
    let starCount = item.dims;
    if (item.code === report.bestCode) {
      tag = '<span class="rank-tag best">天选之人</span>';
      starCount = 4;
    } else if (item.code === report.worstCode) {
      tag = '<span class="rank-tag worst">摩擦最大</span>';
    }
    return '\n      <div class="rank-item">' +
      '<span class="rank-num">' + (i + 1) + '</span>' +
      '<span class="rank-code">' + escapeHtml(item.code) + '</span>' +
      '<span class="rank-name">' + escapeHtml(name) + '</span>' +
      '<span class="rank-stars">' + stars(starCount) + '</span>' +
      tag +
      '</div>';
  });
  return theoryNote("排序说明", "匹配度基于四个维度的契合程度计算。星级越高，你们的关系操作系统越接近；但差异不一定是坏事，互补型组合也可能激活彼此缺失的能力。") +
    '\n    <div class="rank-list">' + items.join("") + '</div>';
}

function compactSystem(code) {
  return code
    .split("")
    .map((letter) => dimensionText[letter].title)
    .join(" / ");
}

function dimensionComparisonCards(myCode, otherCode, mode) {
  const my = myCode.split("");
  const other = otherCode.split("");
  const match = mode === "match";
  const pairs = [
    {
      title: "钱、资源和现实压力",
      same: {
        R: match
          ? "你们都倾向先看现实底盘：预算、债务、责任、家庭安全垫能不能撑住。匹配点在于重大决策更容易谈到同一张表上。"
          : "你们都很看重现实可控，但也可能一起把关系谈成项目审查。摩擦会出现在谁都不愿先给柔软和信任的时候。",
        E: match
          ? "你们都倾向先看关系态度：对方有没有站在自己这边、有没有看见这件事对人的意义。匹配点在于彼此更容易感到被理解。"
          : "你们都很在意情感意义，但也可能一起回避现实账本。摩擦会出现在感受被反复确认，问题却迟迟没有落地方案的时候。"
      },
      diff: match
        ? "一个负责把现实风险摆上桌，一个负责提醒关系里的人不能被数字吞掉。互补成立的前提，是风险和感受都被认真对待。"
        : "一个觉得先算清才安全，一个觉得先确认态度才安全。长期下来，很容易变成“你太冷”和“你太情绪化”的互相误读。"
    },
    {
      title: "家庭、边界和责任分工",
      same: {
        C: match
          ? "你们都容易把伴侣、家人、资源和照料看成共同生态。匹配点在于遇到家庭事务时，更愿意一起扛、一起协调。"
          : "你们都容易把共同体放得很大，但边界可能越来越薄。摩擦会出现在两个人都被家庭责任拖走，却没人先说“我们的小家也需要保护”。",
        I: match
          ? "你们都重视小家庭和个人边界。匹配点在于彼此更懂空间、许可感和不被打扰的重要性。"
          : "你们都很重视主权和空间，但也可能把独立推到孤立。摩擦会出现在谁都不愿先开口求助，关系慢慢变成两座并排的岛。"
      },
      diff: match
        ? "一个更会经营共同体，一个更会守住小家庭边界。互补成立的前提，是照料责任和私人空间都有明确规则。"
        : "一个想把更多人纳入关系系统，一个想把边界守得更清楚。长期下来，家庭聚会、父母照料、信息共享都会变成高频拉扯。"
    },
    {
      title: "吵架、修复和连接回应",
      same: {
        L: match
          ? "你们都偏好先复盘事实、责任和方案。匹配点在于冲突后比较容易进入问题解决，而不是一直停在情绪里。"
          : "你们都想先讲清楚，但也可能一起进入防御和辩论。摩擦会出现在两个人都在解释自己没错，却没人先接住对方。",
        A: match
          ? "你们都偏好先恢复连接和被在乎的感觉。匹配点在于吵架后更容易用回应、安抚和靠近把关系拉回来。"
          : "你们都需要先被接住，但也可能一起陷入追问和确认。摩擦会出现在连接感被反复索要，具体问题却没有被处理。"
      },
      diff: match
        ? "一个擅长把问题讲清，一个擅长把人接住。互补成立的前提，是先约定顺序：先安抚还是先复盘，不要临场互相指责。"
        : "一个要事实闭环，一个要情绪回应。长期下来，很容易形成追问-退缩或批评-防御：越想修复，越像攻击。"
    },
    {
      title: "稳定、成长和长期节奏",
      same: {
        S: match
          ? "你们都珍惜稳定、承诺和可依赖的日常。匹配点在于关系更容易形成秩序、计划和长期安全感。"
          : "你们都看重稳定，但也可能一起把变化拖到太晚。摩擦会出现在关系表面没问题，内在生命力却慢慢变低。",
        D: match
          ? "你们都需要关系持续打开新经验、新身份和新目标。匹配点在于彼此更愿意一起升级生活版本。"
          : "你们都追求成长和变化，但也可能一起缺少停靠点。摩擦会出现在目标一直更新，关系却没有稳定恢复的地方。"
      },
      diff: match
        ? "一个提供安全基地，一个提供扩张动力。互补成立的前提，是变化有节奏，稳定不等于停滞。"
        : "一个要可依赖的基本盘，一个要持续扩张的生命力。长期下来，一个觉得对方折腾，一个觉得对方停滞。"
    }
  ];

  return pairs.map((pair, index) => ({
    title: pair.title,
    body: my[index] === other[index] ? pair.same[my[index]] : pair.diff
  }));
}

function bestScenarioCards(myCode, otherCode) {
  const my = myCode.split("");
  const other = otherCode.split("");
  return [
    {
      title: "做重大决定时",
      body: my[0] === other[0]
        ? "你们更容易共享同一套决策语言：要么先把现实条件谈清，要么先把关系态度确认好，沟通成本相对低。"
        : "你们能形成双重校验：一个人看风险，一个人看意义。适合一起处理买房、投资、职业选择、家庭大额支出这类复杂决策。"
    },
    {
      title: "遇到家庭压力时",
      body: my[1] === other[1]
        ? "你们对共同体和边界的默认设置接近，不容易在“该不该管、该管到哪里”这类问题上反复内耗。"
        : "你们一个补生态经营，一个补边界保护。处理父母照料、亲友介入、信息共享时，只要提前分工，反而能互相兜底。"
    },
    {
      title: "吵架后修复时",
      body: my[2] === other[2]
        ? (my[2] === "L"
          ? "你们都偏向先复盘事实和方案。好处是冲突后更容易坐下来讲清楚，减少反复猜测。"
          : "你们都偏向先恢复连接和安抚。好处是冲突后更懂如何让对方感觉“关系还在”。")
        : "你们能同时覆盖“人要被接住”和“事要被讲清”。关键是别争谁的顺序更正确，而是把两个步骤都完成。"
    },
    {
      title: "长期生活里",
      body: my[3] === other[3]
        ? "你们对长期关系的节奏预期接近，不容易一方拼命求稳、另一方拼命求变。"
        : "你们可以一个负责安全基地，一个负责生命扩张。适合把稳定计划和共同新经验同时放进关系日程。"
    }
  ];
}

function worstLongTermCards(myCode, otherCode) {
  const my = myCode.split("");
  const other = otherCode.split("");
  return [
    {
      title: "钱和风险会变成态度审判",
      body: my[0] === other[0]
        ? "你们可能不是方向相反，而是同一种需求被放大：都要现实安全时，关系会变得紧绷；都要情感确认时，现实问题容易拖延。"
        : "一方觉得“你不算清就是不负责”，另一方觉得“你只算账就是不爱我”。越到买房、债务、失业、投资这类节点，越容易把事情升级成对人的否定。"
    },
    {
      title: "家庭边界会反复爆雷",
      body: my[1] === other[1]
        ? "同向并不一定轻松。两个共同体型可能一起过度卷入家庭；两个边界型可能一起回避照料责任，直到压力集中爆发。"
        : "一方想把父母、亲友、资源和照料纳入共同系统，另一方会觉得小家庭被入侵。长期关系里，节假日、同住、照护、借钱都可能成为争吵源。"
    },
    {
      title: "冲突会进入负循环",
      body: my[2] === other[2]
        ? "你们可能在同一个修复入口里卡住：都讲道理时没人先服软，都要安抚时没人真正处理问题。"
        : "一个越要复盘，另一个越觉得没被爱；一个越要靠近，另一个越觉得被逼迫。典型结果是追问-退缩、批评-防御、冷处理反复出现。"
    },
    {
      title: "长期节奏会互相消耗",
      body: my[3] === other[3]
        ? "同向也有风险：两个稳定型可能一起失去更新能力，两个成长型可能一起缺少生活锚点。"
        : "一方想把生活过稳，另一方想不断升级。几年后，稳定的一方会觉得对方永远不满足，成长的一方会觉得自己被拖住。"
    }
  ];
}

function worstRepairCards(myCode, otherCode) {
  const my = myCode.split("");
  const other = otherCode.split("");
  return [
    {
      title: "先建立不可跳过的沟通顺序",
      body: my[2] === other[2]
        ? "约定冲突后既要有情绪回应，也要有事实复盘。你们越像，越要防止一起卡在同一种修复方式里。"
        : "把“先安抚 10 分钟，再复盘事实”或“先暂停 30 分钟，约定几点回来谈”写成规则。没有顺序，就会每次都争谁更合理。"
    },
    {
      title: "把钱和家庭做成书面规则",
      body: my[0] === other[0] && my[1] === other[1]
        ? "即使默认观念相近，也要写清预算、照料、父母介入、借款和隐私边界，避免同向需求过度膨胀。"
        : "不要只靠临场善意。预算上限、家庭介入边界、照料责任、信息共享范围，都需要提前写下来。"
    },
    {
      title: "给彼此一个翻译句式",
      body: "练习把指责改成需求：不要说“你就是不靠谱/不爱我”，改成“这件事让我需要现实安全/情感确认/边界/共同目标”。先翻译，再讨论。"
    },
    {
      title: "设置止损观察期",
      body: "如果 30 到 60 天内，双方都不愿为这套规则做稳定改变，就不要用喜欢硬撑长期关系。喜欢可以很强，但摩擦力会更强。"
    }
  ];
}

function renderBestSection(report, allReports) {
  const key = "真正互补不等于自动合拍。你们要练习把差异翻译成各自想保护的东西：一个人可能在保护现实，一个人在保护感受；一个人在保护边界，一个人在保护连接。";
  return `
    <div class="match-heading best">
      <span>最适配组合</span>
      <strong>${escapeHtml(report.bestName)} ${escapeHtml(report.bestCode)}</strong>
    </div>
    <h3>为什么你会被 TA 吸引</h3>
    ${paragraphs(report.bestWhy)}
    ${theoryNote("适配视角", "最适配不是四维完全一致，而是差异能否变成系统增益。感知伴侣回应负责让人觉得被看见，自我扩张负责让关系继续生长。")}
    <h3>匹配度主要体现在哪些方面</h3>
    ${infoCards(dimensionComparisonCards(report.code, report.bestCode, "match"))}
    <h3>可能出现的高光场景</h3>
    ${infoCards(bestScenarioCards(report.code, report.bestCode))}
    <h3>TA 的简版系统</h3>
    <p>${escapeHtml(compactSystem(report.bestCode))}</p>
    <h3>相处关键</h3>
    <p>${escapeHtml(key)}</p>`;
}

function renderWorstSection(report, allReports) {
  const signal = "早期信号是：你发现自己一直在解释、证明、等待或消耗，却很少真的变得更安心。遇到这种状态，不要急着判定谁对谁错，先看这段关系是否长期触发你的核心防御。";
  return `
    <div class="match-heading worst">
      <span>摩擦阻力最大</span>
      <strong>${escapeHtml(report.worstName)} ${escapeHtml(report.worstCode)}</strong>
    </div>
    <h3>为什么不匹配</h3>
    ${paragraphs(report.worstDanger)}
    ${theoryNote("避雷视角", "这里不是给某类人定罪，而是识别你们两套关系操作系统之间的摩擦力。喜欢可以制造吸引，但长期相处靠的是冲突能否被修复、压力能否被共同承担。")}
    <h3>摩擦主要体现在哪些方面</h3>
    ${infoCards(dimensionComparisonCards(report.code, report.worstCode, "friction"))}
    <h3>长期关系里可能出现的问题</h3>
    ${infoCards(worstLongTermCards(report.code, report.worstCode))}
    <h3>如果你非常喜欢 TA，需要做什么</h3>
    ${theoryNote("先说结论", "这类组合建议尽量避免直接进入高承诺关系。如果已经非常喜欢，至少要先完成下面这些调整，再判断值不值得继续投入。")}
    ${infoCards(worstRepairCards(report.code, report.worstCode))}
    <h3>TA 的简版系统</h3>
    <p>${escapeHtml(compactSystem(report.worstCode))}</p>
    <h3>早期识别与降损信号</h3>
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
  const title = `${REPORT_PRODUCT_NAME} — ${report.name}`;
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
.axis-card .axis-lens{margin-top:8px;color:#5f6b7a}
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
.theory-note{padding:14px 16px;margin:14px 0;background:#f7f6f4;border:1px solid #e2e0dc;border-radius:8px}
.theory-note strong{display:block;font-size:13px;color:#2d3748;margin-bottom:4px}
.theory-note p{font-size:13px;line-height:1.7;margin:0;color:#5f6b7a}
.match-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;padding:12px 14px;border-radius:8px}
.match-heading span{font-size:12px;font-weight:800}
.match-heading strong{font-size:15px}
.match-heading.best{background:#e6f4ea;color:#38a169}
.match-heading.worst{background:#fde8e8;color:#c53030}
.rank-list{display:grid;gap:6px}
.rank-item{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#f7f6f4;border:1px solid #e2e0dc;border-radius:8px;font-size:13px}
.rank-num{width:22px;height:22px;border-radius:6px;background:#6b7b8d;color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex:0 0 auto}
.rank-code{font-weight:700;letter-spacing:2px;color:#2d3748;flex:0 0 auto}
.rank-name{color:#4a5568;flex:1;min-width:0}
.rank-stars{color:#d69e2e;letter-spacing:1px;flex:0 0 auto;white-space:nowrap}
.rank-tag{font-size:11px;padding:2px 8px;border-radius:12px;letter-spacing:1px;flex:0 0 auto}
.rank-tag.best{background:#e6f4ea;color:#38a169}
.rank-tag.worst{background:#fde8e8;color:#c53030}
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
      <div class="brand">${escapeHtml(REPORT_PRODUCT_NAME)}</div>
      <h1>${escapeHtml(report.name)}</h1>
      <div class="code">${escapeHtml(report.code)}</div>
      <p class="oneliner">${escapeHtml(report.oneliner)}</p>
    </header>

    ${moduleHtml("01", "你的关系操作系统", `
      ${theoryNote("非诊断说明", "HLTI 描述的是亲密关系里的操作偏好，不是心理诊断。它关心的是你在钱、边界、冲突和成长四类压力下，会优先启动哪套保护系统。")}
      ${paragraphs(report.portrait)}
      ${paragraphs(report.strategy)}
      <div class="axis-grid">${renderDimensionCards(report.code)}</div>
    `)}

    ${moduleHtml("02", "你的依恋与连接模式", `
      ${renderConnectionMode(report.code)}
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
      ${theoryNote("盲区机制", "盲区通常不是缺点，而是保护策略过度启动：你越想用最熟悉的方式保住安全，越可能忽略伴侣正在索要另一种同样重要的安全。")}
    `)}

    ${moduleHtml("05", "你的伴侣使用说明", `
      ${theoryNote("回应原则", "伴侣最需要知道的不是如何讨好你，而是如何让你感觉被理解、被确认、被关心。具体到行为，就是先用对你的系统能接收的方式靠近。")}
      ${renderPartnerManual(report.code)}
    `)}

    ${moduleHtml("06", "共同压力与决策地图", renderStressMap(report.code))}

    ${moduleHtml("07", "关系成长与自我扩张", renderExpansionModule(report.code))}

    ${moduleHtml("08", "最适配组合深度解析", renderBestSection(report, allReports))}

    ${moduleHtml("09", "摩擦阻力最大组合", renderWorstSection(report, allReports))}

    ${moduleHtml("10", "匹配度排行榜", renderCompatibilityRanking(report, allReports))}

    <section class="closing">
      <h2>关系回响</h2>
      ${paragraphs(report.closing)}
      <img class="qr" src="qrcode.png" alt="HLTI 测试二维码">
      <div class="footer-note">扫码测你的亲密关系操作系统</div>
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
