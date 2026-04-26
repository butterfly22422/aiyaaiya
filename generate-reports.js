const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'reports');

const tpl = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>HLTI 精算报告 — {{NAME}}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;}
body{background:#edeae6;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;padding:20px 0;}
.report{width:375px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.08);}
.brand{background:#2d3748;color:#fff;padding:28px 24px;text-align:center;}
.brand-logo{font-size:20px;font-weight:300;letter-spacing:6px;margin-bottom:4px;}
.brand-sub{font-size:11px;opacity:0.5;letter-spacing:2px;}
.hero{padding:36px 24px 28px;text-align:center;background:linear-gradient(180deg,#f7f6f4 0%,#fff 100%);}
.hero-name{font-size:38px;font-weight:800;color:#2d3748;letter-spacing:8px;margin-bottom:8px;}
.hero-code{font-size:13px;color:#8fa3b8;letter-spacing:4px;margin-bottom:14px;}
.hero-line{font-size:15px;color:#6b7b8d;font-style:italic;line-height:1.6;}
.section{padding:22px 24px;border-top:1px solid #f0eeeb;}
.section-label{font-size:12px;color:#8fa3b8;letter-spacing:3px;text-transform:uppercase;margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.section-label::before,.section-label::after{content:"";flex:1;height:1px;background:#e2e0dc;}
.section-text{font-size:14px;color:#4a5568;line-height:1.9;}
.match-section{padding:22px 24px;border-top:1px solid #f0eeeb;}
.match-header{display:flex;align-items:center;gap:10px;margin-bottom:10px;}
.match-tag{font-size:11px;padding:3px 10px;border-radius:20px;letter-spacing:1px;}
.match-tag.best{background:#e6f4ea;color:#38a169;}
.match-tag.worst{background:#fde8e8;color:#c53030;}
.match-name{font-size:16px;font-weight:700;color:#2d3748;}
.match-code{font-size:12px;color:#8fa3b8;margin-left:4px;}
.match-text{font-size:13px;color:#6b7b8d;line-height:1.8;}
.footer{background:#2d3748;color:#fff;padding:28px 24px;text-align:center;}
.footer-cta{font-size:13px;opacity:0.7;letter-spacing:2px;margin-bottom:14px;}
.footer-qr{width:120px;height:120px;background:#fff;border-radius:8px;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;color:#8fa3b8;font-size:11px;}
.footer-brand{font-size:11px;opacity:0.4;letter-spacing:2px;}
</style>
</head>
<body>
<div class="report">
  <div class="brand">
    <div class="brand-logo">HLTI</div>
    <div class="brand-sub">婚恋底层逻辑精算报告</div>
  </div>
  <div class="hero">
    <div class="hero-name">{{NAME}}</div>
    <div class="hero-code">{{CODE}}</div>
    <div class="hero-line">{{ONELINER}}</div>
  </div>
  <div class="section">
    <div class="section-label">底层画像</div>
    <div class="section-text">{{DESC}}</div>
  </div>
  <div class="section">
    <div class="section-label">生存策略</div>
    <div class="section-text">{{STRATEGY}}</div>
  </div>
  <div class="section">
    <div class="section-label">致命盲点</div>
    <div class="section-text">{{BLIND}}</div>
  </div>
  <div class="match-section">
    <div class="match-header">
      <span class="match-tag best">天选之人</span>
      <span class="match-name">{{BEST_NAME}}</span>
      <span class="match-code">{{BEST_CODE}}</span>
    </div>
    <div class="match-text">{{BEST_TEXT}}</div>
  </div>
  <div class="match-section">
    <div class="match-header">
      <span class="match-tag worst">高危人格</span>
      <span class="match-name">{{WORST_NAME}}</span>
      <span class="match-code">{{WORST_CODE}}</span>
    </div>
    <div class="match-text">{{WORST_TEXT}}</div>
  </div>
  <div class="footer">
    <div class="footer-cta">扫码测你的婚恋底层代码</div>
    <div class="footer-qr">二维码占位</div>
    <div class="footer-brand">HLTI 婚恋底层逻辑精算系统</div>
  </div>
</div>
</body>
</html>`;

const all = {
  RCLS:{name:"铁算盘",oneliner:"你不是在谈恋爱，你是在做尽调。",desc:"你用风险评估代替心动，用资产配置代替浪漫。你的安全感来自可控性——每一笔情感投入都要看到回报率。你不是不爱，你只是把爱翻译成了Excel。",strategy:"用数据和逻辑构建关系的安全网，一切决策都经过成本收益分析。",blind:"你以为算清楚就不会受伤，但感情里最致命的变量恰恰是你算不到的。",bestCode:"ECAD",bestName:"造梦师",bestText:"你缺的是“不可控的心动”，造梦师恰好是那个能让你的Excel崩溃的人。TA的感性和冒险精神能撬开你的防御系统，而你的理性和资源整合能力能帮TA把梦落地。你们是“算盘遇上了算不清的人”——这恰恰是你最需要的。",worstCode:"EILD",worstName:"旷野",worstText:"旷野不属于任何人，而你需要确定性。你越想把TA纳入你的资产负债表，TA越往外跑。你会把TA的自由解读为“不可控风险”，TA会把你的规划解读为“牢笼”。最终你算清了所有账，唯独算不出TA什么时候离开。"},
  RCLD:{name:"掌门人",oneliner:"你要的不是伴侣，是联合创始人。",desc:"你天生是关系里的CEO——资源整合、战略规划、家族经营，你全都要管。你的爱是一种投资，你期待对方跟你一起把这个“公司”做大。",strategy:"把婚姻当事业经营，用目标管理和资源调配驱动关系向前。",blind:"你把所有人都变成了你的棋子，包括你最爱的人。",bestCode:"ECAS",bestName:"纯爱战士",bestText:"你需要一个不跟你算账的人。纯爱战士的无条件投入能软化你的控制欲，而你的战略眼光和资源能力能给TA一个安全的舞台。你负责方向，TA负责温度——前提是你别把TA的真心也当成KPI。",worstCode:"EIAS",worstName:"摆渡人",worstText:"摆渡人的共情力会让你误以为TA在配合你的战略，但TA其实只是在照顾你的情绪。当你发现TA没有野心、不想“做大做强”时，你会失望；当TA发现你的温柔都是有目的的，TA会心寒。"},
  RCAS:{name:"定海神针",oneliner:"所有人都说你适合结婚，但没人问你累不累。",desc:"你是家族的稳定器——上能安抚长辈，下能照顾伴侣，永远是那个最靠谱的人。你的爱是一种责任，沉默、持久、不求回报。",strategy:"用“被需要”来确认自己的价值，用稳定和付出维系关系的安全感。",blind:"你把“被需要”当成了“被爱”，直到有一天你发现自己已经空了。",bestCode:"EIAD",bestName:"追光者",bestText:"追光者是最能让你“活过来”的人。TA的感性和冲动会打破你日复一日的责任循环，提醒你：你也是一个有欲望的人。而你的稳定和包容，恰好是追光者最缺的锚。你们是“灯塔和飞蛾”——只要飞蛾愿意停下来。",worstCode:"RILD",worstName:"顶级玩家",worstText:"顶级玩家会把你的付出当成理所当然，因为在TA的博弈框架里，你的“不求回报”等于“没有谈判筹码”。你越付出，TA越轻视。你会耗尽自己，TA连谢谢都不会说。"},
  RCAD:{name:"幕后推手",oneliner:"你永远在为别人搭舞台，却忘了自己也想上台。",desc:"你有掌门人的格局，又有定海神针的温度。你擅长在幕后操盘，用情感和资源同时推动关系向前。你的爱是一种赋能。",strategy:"通过成全别人来实现自己的价值，在幕后用资源和情感双重杠杆撬动关系。",blind:"你太习惯成全别人，以至于忘了问自己到底想要什么。",bestCode:"EIAS",bestName:"摆渡人",bestText:"摆渡人是唯一能“看见”你的人。你们都习惯为别人付出，但摆渡人的共情力能穿透你的“幕后”角色，看到你藏起来的需求。你们是“两个给予者终于学会了接受”——前提是你们都愿意先停下来。",worstCode:"RILS",worstName:"孤岛堡垒",worstText:"孤岛堡垒不需要你的赋能，也不会回应你的情感投入。你越想推动TA，TA越往后退。你会觉得自己的价值被否定，TA会觉得你在入侵。"},
  RILS:{name:"孤岛堡垒",oneliner:"你的安全感不来自任何人，这既是铠甲也是牢笼。",desc:"你是最难被攻破的类型——经济独立、情感自洽、边界清晰。你不需要任何人来完整你，但这也意味着没有人能真正走进你。",strategy:"用独立和边界感构建绝对安全区，拒绝一切可能带来失控的亲密。",blind:"你以为不依赖就不会受伤，但孤独本身就是一种慢性伤害。",bestCode:"ECAD",bestName:"造梦师",bestText:"造梦师是唯一有耐心和天真去敲你城门的人。TA不会被你的冷漠吓退，因为TA相信爱能改变一切——包括你。而你的理性和稳定，恰好是造梦师最需要的地基。你们是“堡垒遇上了不怕碰壁的人”。",worstCode:"RCAD",worstName:"幕后推手",worstText:"幕后推手会试图用资源和情感双重渗透你的边界，这会触发你最深的防御机制。你会把TA的好意解读为控制，TA会把你的拒绝解读为不领情。"},
  RILD:{name:"顶级玩家",oneliner:"你眼里没有感情，只有筹码和赔率。",desc:"你是婚恋市场上最冷静的猎手——精准评估、快速决策、绝不恋战。你把感情当成一场博弈，而你永远要赢。",strategy:"用博弈思维经营关系，精准计算每一步的收益和风险，绝不做亏本买卖。",blind:"你赢了所有的局，却输了唯一想留住的人。",bestCode:"ECAS",bestName:"纯爱战士",bestText:"纯爱战士是你的系统漏洞。TA的无条件付出会让你的博弈框架彻底失效——你算不清一个不跟你算账的人。TA的纯粹会让你第一次怀疑：也许感情不是一场需要赢的游戏。",worstCode:"RCAS",worstName:"定海神针",worstText:"定海神针会无条件付出，但这不会让你感动，只会让你觉得“好拿捏”。你会不自觉地压榨TA的善意，直到TA被掏空。这不是博弈，这是单方面的消耗。"},
  RIAS:{name:"守夜人",oneliner:"嘴上说不需要任何人，转头默默守了一整夜。",desc:"你是最矛盾的类型——理性告诉你要独立，本能却让你忍不住守护。你的爱是一种克制的深情，从不说出口，但全写在行动里。",strategy:"用行动代替语言，用克制代替表达，在独立的外壳下偷偷守护重要的人。",blind:"你的克制被误读为冷漠，你守护的人可能永远不知道你有多在乎。",bestCode:"ECLD",bestName:"野心家",bestText:"野心家的直接和外放恰好能破解你的克制。TA不会等你慢慢表达——TA会主动来找你、逼你说出口。而你沉默的深情，恰好是野心家在征服世界之后最想回到的港湾。你们是“沉默的守护者遇上了不肯被沉默对待的人”。",worstCode:"EILD",worstName:"旷野",worstText:"旷野和你一样沉默，但TA的沉默是因为不在乎，而你的沉默是因为太在乎。你会默默守护一个永远不会回头的人，直到你的深情变成独角戏。"},
  RIAD:{name:"止损师",oneliner:"你的温柔自带有效期，过期自动清仓。",desc:"你能给出极致的深情，但前提是对方值得。一旦你判定这段关系的ROI为负，你会毫不犹豫地止损离场。你的爱是一种有条件的全力以赴。",strategy:"全力投入但设置止损线，一旦触发红线立刻撤退，绝不在沉没成本上纠缠。",blind:"你以为及时止损是理性，但有些感情的价值不在报表上。",bestCode:"ECLS",bestName:"体面人",bestText:"体面人的稳定和可预测性能让你的止损线一直不被触发。TA不会给你惊吓，只会给你安心。而你的深情（在有效期内）恰好是体面人最渴望的——TA活在别人的期待里太久了，需要一个真正看见TA的人。",worstCode:"EIAS",worstName:"摆渡人",worstText:"摆渡人会无限包容你，但这种包容会让你误判——你以为TA没有底线，于是不断试探。当摆渡人终于被掏空、不再回应时，你会启动止损。但这一次，离开的不是不值得的人，而是唯一真心对你的人。"},
  ECLS:{name:"体面人",oneliner:"你活在所有人的期待里，活得很好，但不是你。",desc:"你是社会标准下的完美伴侣——顾家、体面、识大体。你的爱是一种表演，不是因为虚伪，而是因为你真的相信“应该”比“想要”更重要。",strategy:"用社会规范和他人期待作为行动指南，在“正确”的框架里寻找安全感。",blind:"你活成了所有人期待的样子，唯独不是你自己。",bestCode:"RIAD",bestName:"止损师",bestText:"止损师是唯一不会被你的“体面”骗到的人。TA看的不是你的表演，而是你的真实——因为TA只为真实的东西买单。TA的直接和果断能帮你撕掉面具，而你的稳定和周全，恰好是止损师愿意留下来的理由。",worstCode:"EILD",worstName:"旷野",worstText:"旷野会让你所有的“体面”失去意义。TA不在乎你的社会角色、你的得体表现、你精心维护的形象。你越努力表演，TA越觉得无聊。你会在TA面前第一次感到：我所有的努力都是白费的。"},
  ECLD:{name:"野心家",oneliner:"你什么都想要，偏偏运气还不错。",desc:"你是最有野心的类型——事业要最好的，伴侣要最好的，人生要最好的。你的爱是一种征服，你需要一个配得上你野心的人。",strategy:"用野心驱动一切，在关系中追求“最优解”，不断升级自己和伴侣的人生版本。",blind:"你把“更好”当成了目的地，但它其实是一条没有终点的路。",bestCode:"RIAS",bestName:"守夜人",bestText:"守夜人是你征服世界之后最想回到的地方。TA不会跟你争，不会跟你抢，只会在你累了的时候默默守着你。TA的克制和深情，恰好能平衡你永不停歇的野心。你负责往前冲，TA负责在身后接住你。",worstCode:"RILS",worstName:"孤岛堡垒",worstText:"孤岛堡垒不会被你的野心感染，也不会配合你的人生规划。你越想拉TA一起往上走，TA越觉得你在侵犯TA的独立。你会觉得TA没有上进心，TA会觉得你太强势。"},
  ECAS:{name:"纯爱战士",oneliner:"你的爱没有条件，但你的命有。",desc:"你是最纯粹的爱人——全身心投入、不计回报、为爱燃烧。你相信爱本身就是意义，不需要任何附加条件。",strategy:"用无条件的爱和全身心的投入来维系关系，相信真心一定能换来真心。",blind:"你的无条件付出正在被有条件的人消耗，而你还觉得是自己不够好。",bestCode:"RILD",bestName:"顶级玩家",bestText:"听起来像送羊入虎口，但这是唯一能让顶级玩家“破防”的组合。你的无条件付出会让TA的博弈框架彻底失效——TA第一次遇到一个不跟TA算账的人，会不知所措。如果TA能被你融化，这就是最强的组合；如果不能，你要学会及时离开。",worstCode:"RILD",worstName:"顶级玩家",worstText:"同一个人，既是天选也是高危。区别在于：如果顶级玩家愿意为你放下博弈思维，你们就是天选；如果TA继续把你当筹码，你就是TA的提款机。关键看TA，不看你。"},
  ECAD:{name:"造梦师",oneliner:"你相信爱情能改变一切，一切觉得你天真。",desc:"你是最浪漫的理想主义者——你相信爱可以跨越阶层、打破规则、改变命运。你的爱是一种信仰。",strategy:"用理想和信念驱动关系，相信只要足够相爱，一切问题都能被解决。",blind:"你把“相信”当成了“事实”，但现实不会因为你的信仰而改变。",bestCode:"RILS",bestName:"孤岛堡垒",bestText:"你是唯一有耐心和天真去敲开孤岛堡垒城门的人。别人看到TA的冷漠会转身走，你会觉得“TA只是还没遇到对的人”。而TA的理性和稳定，恰好能帮你把天马行空的梦变成可执行的计划。你们是“梦想家遇上了工程师”。",worstCode:"RILD",worstName:"顶级玩家",worstText:"顶级玩家会利用你的天真。你以为TA被你的真心打动了，其实TA只是在评估你的利用价值。你的信仰在TA眼里是弱点，不是魅力。"},
  EILS:{name:"人间清醒",oneliner:"你什么都看透了，就是不愿意看透自己。",desc:"你是最通透的类型——看得清人性、算得明利弊、守得住底线。你的爱是一种选择，经过深思熟虑的选择。",strategy:"用洞察力和边界感保护自己，只在确认安全后才投入感情。",blind:"你看透了所有人，却看不透自己为什么还是会心软。",bestCode:"RCLD",bestName:"掌门人",bestText:"掌门人是唯一不会被你“看透”吓退的人。TA的格局和野心能让你觉得“这个人值得”，而你的通透和冷静，恰好是掌门人最需要的军师。你们是“看透一切的人遇上了值得看的人”。",worstCode:"ECAD",worstName:"造梦师",worstText:"造梦师的天真会让你觉得不可理喻。你看得太清楚了，TA的每一个梦在你眼里都是漏洞。你会忍不住拆穿，TA会觉得你冷血。你们是“清醒”和“做梦”的根本冲突。"},
  EILD:{name:"旷野",oneliner:"你不属于任何人，包括你自己。",desc:"你是最自由的灵魂——不被任何关系定义，不被任何期待束缚。你的爱是一阵风，来去自由，无法被拥有。",strategy:"用自由和流动性定义自己，拒绝一切试图固定你的力量。",blind:"你以为自由是不被束缚，但真正的自由是有能力选择留下。",bestCode:"RCAS",bestName:"定海神针",bestText:"定海神针不会追你、不会困你、不会要求你改变。TA只是在那里，像一座灯塔，你想回来的时候永远亮着。TA的稳定不是牢笼，而是你唯一愿意停靠的港湾——因为TA从不要求你停下。",worstCode:"ECLS",worstName:"体面人",worstText:"体面人需要你扮演一个“合格伴侣”的角色，而你最讨厌的就是角色。TA的社会期待会让你窒息，你的自由散漫会让TA崩溃。你们是“框架”和“反框架”的死循环。"},
  EIAS:{name:"摆渡人",oneliner:"你渡了所有人，却没人来渡你。",desc:"你是最温暖的存在——共情力极强，永远能感受到别人的痛苦，永远是那个主动伸出手的人。你的爱是一种救赎。",strategy:"用共情和付出建立连接，通过“渡人”来确认自己存在的意义。",blind:"你一直在渡别人，却忘了自己也在河里。",bestCode:"RCAD",bestName:"幕后推手",bestText:"幕后推手是唯一能“反向渡你”的人。你们都是给予者，但幕后推手的资源整合能力意味着TA的给予不只是情感上的——TA能真正帮你解决问题，而不只是陪你哭。你们是“两个渡人的人终于渡到了彼此”。",worstCode:"RIAD",worstName:"止损师",worstText:"止损师会在你最需要TA的时候离开。你的无限包容会让TA觉得“这段关系没有风险”，于是不断试探你的底线。当你终于被掏空、无力再渡时，TA会判定你“价值归零”，然后干脆利落地止损。你渡了TA，TA清仓了你。"},
  EIAD:{name:"追光者",oneliner:"你追的不是人，是一种感觉。",desc:"你是最感性的冒险家——追逐心动的感觉、追逐灵魂的共振、追逐那个让你觉得“活着”的瞬间。你的爱是一种瘾。",strategy:"用感觉和直觉引导关系，追逐让自己“活着”的体验，拒绝一切平淡和麻木。",blind:"你追的光可能只是海市蜃楼，而你身后那个举着灯的人，你从没回头看过。",bestCode:"RCAS",bestName:"定海神针",bestText:"定海神针是你追了一圈之后最终会回到的人。TA不会追你，不会跟你抢，只会在原地等你。TA的稳定和沉默不是无趣，而是你所有冒险之后最需要的安全感。你负责追光，TA负责留灯。",worstCode:"RCLS",worstName:"铁算盘",worstText:"铁算盘会把你的每一次心动都翻译成“不理性”。你追的感觉在TA眼里是“情绪化”，你的冒险在TA眼里是“高风险”。你会觉得TA无趣到窒息，TA会觉得你不靠谱到崩溃。"}
};

for (const [code, d] of Object.entries(all)) {
  const html = tpl
    .replace(/\{\{NAME\}\}/g, d.name)
    .replace(/\{\{CODE\}\}/g, code)
    .replace(/\{\{ONELINER\}\}/g, d.oneliner)
    .replace(/\{\{DESC\}\}/g, d.desc)
    .replace(/\{\{STRATEGY\}\}/g, d.strategy)
    .replace(/\{\{BLIND\}\}/g, d.blind)
    .replace(/\{\{BEST_CODE\}\}/g, d.bestCode)
    .replace(/\{\{BEST_NAME\}\}/g, d.bestName)
    .replace(/\{\{BEST_TEXT\}\}/g, d.bestText)
    .replace(/\{\{WORST_CODE\}\}/g, d.worstCode)
    .replace(/\{\{WORST_NAME\}\}/g, d.worstName)
    .replace(/\{\{WORST_TEXT\}\}/g, d.worstText);
  fs.writeFileSync(path.join(dir, 'report-' + code + '.html'), html, 'utf8');
  console.log('OK ' + code + ' ' + d.name);
}
