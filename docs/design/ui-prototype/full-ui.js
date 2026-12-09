"use strict";

const reviewSelect=byId("reviewScreen");
const reviewLayer=byId("fullReviewLayer");
const reviewGroups=[
  {label:"入口与战斗",items:[
    ["lobby","大厅 · 主界面"],["chapter-select","章节选择"],["color-select","初始晶核选择"],
    ["battle","远征战斗 HUD"],["battle-manual","手动攻击模式"],
    ["shop","波间补给商店"],["shop-sold","商店 · 已购槽"],["shop-poor","商店 · 金币不足"],["wave-unlocked","15 波 · 庭院解锁"]
  ]},
  {label:"永久成长",items:[
    ["growth-core","晶核成长 · 三色属性"],["growth-skills","战技永久强化"],["growth-guard","四色抗性"]
  ]},
  {label:"远征构筑",items:[
    ["build-equipment","构筑 · 装备"],["build-charms","构筑 · 符咒"],["build-talents","构筑 · 天赋树"]
  ]},
  {label:"系统与结局",items:[
    ["pause","暂停菜单"],["settings","声音与显示"],["help","颜色与操作说明"],
    ["tutorial","新手引导 · 第 1 页"],["tutorial-2","新手引导 · 第 2 页"],["tutorial-3","新手引导 · 第 3 页"],
    ["abandon","放弃试炼确认"],["rebirth","转生确认"],["save-warning","存档恢复提示"],["save-readonly","存档只读提示"],
    ["death","死亡结算"],["trial-clear","15 波试炼达成"],["expedition-clear","70 波远征通关"]
  ]}
];

for(const group of reviewGroups){
  const parent=document.createElement("optgroup");
  parent.label=group.label;
  for(const [id,title] of group.items){
    const option=document.createElement("option");
    option.value=id;
    option.textContent=title;
    parent.append(option);
  }
  reviewSelect.append(parent);
}

const icon=(name,classes="full-icon")=>'<img class="'+classes+'" src="../../../assets/resources/art/icons/'+name+'.png" alt="">';
const card=(title,description,options={})=>{
  const {tag="构筑",accent="#c49d70",iconName="core",state="",locked=false,buttonLabel="查看页面",target="growth-core"}=options;
  return '<article class="full-card '+(locked?"locked":"")+' '+(state==="equipped"?"active":"")+'" style="--accent:'+accent+'">'
    +icon(iconName)+ '<small>'+tag+(state?" · "+state:"")+'</small><h3>'+title+'</h3><p>'+description+'</p>'
    +(locked?'<button class="full-secondary" type="button" disabled>未解锁</button>':buttonLabel?'<button class="full-secondary" type="button" data-review-to="'+target+'">'+buttonLabel+'</button>':"")
    +'</article>';
};
const title=(name,sub,close="battle")=>'<header class="full-title"><div><h2>'+name+'</h2><small>'+sub+'</small></div><button type="button" class="full-close" data-review-to="'+close+'" aria-label="返回战斗预览">×</button></header>';
const actions=(primary="进入战斗预览",to="battle",secondary="返回大厅",back="lobby")=>'<footer class="full-actions"><button type="button" class="full-secondary" data-review-to="'+back+'">'+secondary+'</button><button type="button" class="full-cta" data-review-to="'+to+'">'+primary+'</button></footer>';
const gems=(names,values,colors)=>names.map((name,index)=>
  '<div class="full-range"><label>'+icon(["r","g","b"][index],"" )+name+'</label><div class="full-meter"><i style="width:'+values[index]+'%;background:'+colors[index]+'"></i></div><output>'+values[index]+'%</output></div>'
).join("");

function permanentPage(kind){
  const root='<div class="full-panel wide">'+title("晶核觉醒 · 局外永久成长","三色属性会改变伤害与权重；永久点独立于当局金币。当前预览：12 永久点。","lobby");
  const tabs='<nav class="full-tabs" aria-label="永久成长分区">'+[
    ["growth-core","◆ 晶核"],["growth-skills","◇ 战技"],["growth-guard","◈ 抗性"]
  ].map(([key,label])=>'<button type="button" aria-pressed="'+String(key===kind)+'" data-review-to="'+key+'">'+label+'</button>').join("")+'</nav>';
  let content="";
  if(kind==="growth-core"){
    const colors=[["r","赤焰之核","红色增伤 +20% · 权重 +4","#f18686",4],["g","翠光之核","绿色增伤 +15% · 权重 +3","#79dfba",3],["b","苍蓝之核","蓝色增伤 +10% · 权重 +2","#8facfa",2]];
    content='<div class="full-grid" style="--columns:3">'+colors.map(([ico,name,desc,tint,level])=>'<article class="full-card" style="--accent:'+tint+'">'+icon(ico)+'<small>永久属性 · Lv.'+level+'</small><h3>'+name+'</h3><p>'+desc+'</p><button type="button" class="full-cta" data-review-action="upgrade">成长 +1 · 1 点</button></article>').join("")+'</div>'
      +'<div class="full-line"></div><p class="full-copy">当前远征色权重预览：红 44 · 绿 34 · 蓝 22。黑化是独立状态，不代表第四种百分比。</p>'
      +gems(["红","绿","蓝"],[44,34,22],["#ec777a","#6ed7ac","#84a8ee"]);
  }else if(kind==="growth-skills"){
    content='<div class="full-grid" style="--columns:2">'
      +card("炸弹 · 永久强化","等级 3 / 10。每级提升技能基础伤害与范围。装备后需在远征商店获得当局使用资格。",{tag:"主动技能",iconName:"bomb",accent:"#ec8981",state:"Lv.3",buttonLabel:"强化 · 3 点"})
      +card("波 · 永久强化","等级 2 / 10。提升范围伤害；冷却按战斗规则独立计算。",{tag:"主动技能",iconName:"pulse",accent:"#79dfba",state:"Lv.2",buttonLabel:"强化 · 2 点"})
      +'</div><p class="full-copy">永久强化不等于局内解锁：当局仍需在随机货架买到技能后才能释放。</p>';
  }else{
    const guards=[["r","红色抗性","50 · 已减少对应颜色伤害","#ef8580"],["g","绿色抗性","25 · 已减少对应颜色伤害","#77d8a7"],["b","蓝色抗性","75 · 已减少对应颜色伤害","#83a6ef"],["k","黑色抗性","25 · 单独计算，减伤上限 60%","#c3bed7"]];
    content='<div class="full-grid" style="--columns:4">'+guards.map(([ico,name,desc,tint])=>'<article class="full-card" style="--accent:'+tint+'">'+icon(ico)+'<small>永久抗性</small><h3>'+name+'</h3><p>'+desc+'</p><button type="button" class="full-secondary" data-review-action="upgrade">+25 抗性 · 2 点</button></article>').join("")+'</div>'
      +'<p class="full-copy">每次升 25 点，抗性上限 350。减伤同时受颜色对应上限约束。</p>';
  }
  return root+tabs+content+actions("确认成长（预览）","lobby","返回大厅","lobby")+'</div>';
}

const equipment=[
  ["rubyLens","赤曜透镜","红色增伤 +10%","r",20,"#ee837d"],
  ["verdantRotor","翠速转子","普攻速度 +8%","g",30,"#79ddb0"],
  ["sapphirePrism","苍蓝棱镜","蓝色减速 +20%","b",40,"#8cacf0"],
  ["ivoryPlating","白瓷甲片","生命 +15，承伤 -5%","core",50,"#eee3d1"],
  ["blackSeal","黑曜封印","黑化增伤 +15%","k",60,"#b8b8cd"],
  ["echoCore","回响核心","技能伤害 +12%，冷却 -5%","pulse",70,"#b5a2dc"]
];
const charms=[
  ["燎原符咒","全局增伤 +8%，承伤 +5%","r",25,"risk","#ed847b"],
  ["止水符咒","蓝色减速 +25%，普攻速度 -5%","b",45,"motion","#8cadaf"],
  ["疾行符咒","移动速度 +10%","g",55,"motion","#74d8a9"],
  ["回声护符","冷却 -10%，生命 +8","pulse",60,"ward","#9cacf2"],
  ["丰收符咒","金币 +25%，承伤 +3%","coin",70,"risk","#e9c084"]
];
const talentNodes=[
  ["赤色专注","红色增伤 +8%","r","已学习"],
  ["翠色节拍","普攻速度 +6%","g","已学习"],
  ["苍蓝控制","蓝色减速 +15%","b","已学习"],
  ["晶核护壁","承伤 -6%","core","需赤色专注"],
  ["战技共鸣","技能伤害 +10%","bomb","需翠色节拍"],
  ["残片回收","金币 +15%","coin","需苍蓝控制"],
  ["棱晶之心","生命 +12，移速 +5%","core","需晶核护壁"],
  ["虚空戒律","黑化增伤 +10%，冷却 -5%","k","需战技共鸣"]
];

function buildPage(kind){
  const isGear=kind==="build-equipment";
  const isCharm=kind==="build-charms";
  const root='<div class="full-panel wide build-view">'+title("远征构筑", "离开大厅后锁定本轮配置 · 两个装备槽 / 两个符咒槽 / 八节点天赋","lobby");
  const tabs='<nav class="full-tabs">'+[
    ["build-equipment","装备"],["build-charms","符咒"],["build-talents","天赋"]
  ].map(([id,label])=>'<button type="button" aria-pressed="'+String(kind===id)+'" data-review-to="'+id+'">'+label+'</button>').join("")+'</nav>';
  let items="";
  if(isGear||isCharm){
    const list=isGear?equipment:charms;
    const slots=isGear?"槽 1：赤曜透镜":"槽 1：疾行符咒";
    items='<div class="full-slots"><div class="full-slot active">'+slots+'</div><div class="full-slot">槽 2：空槽</div></div>'
      +'<div class="full-grid" style="--columns:3">'+list.map(entry=>{
        const [id,name,desc,ico,wave,group,extra]=isGear
          ? entry
          : ["",entry[0],entry[1],entry[2],entry[3],entry[4],entry[5]];
        const tint=isGear?group:extra;
        const locked=Number(wave)>55;
        const equipped=isGear?id==="rubyLens":name==="疾行符咒";
        return '<article class="full-card '+(equipped?"active":"")+' '+(locked?"locked":"")+'" style="--accent:'+tint+'">'+icon(ico)+'<small>第 '+wave+' 波解锁'+(locked?" · 待解锁":" · 永久")+'</small><h3>'+name+'</h3><p>'+desc+'</p><button type="button" class="'+(locked?"full-secondary":"full-cta")+'" data-review-action="equip" '+(locked?"disabled":"")+'>'+(locked?"尚未解锁":equipped?"已装配 · 点此卸下":"装入槽 1")+'</button></article>'
      }).join("")+'</div><p class="full-copy">'+(isGear?"同一件装备不能占用两个槽位。": "符咒分组互斥：燎原／丰收、止水／疾行；不同组可共存。")+'</p>';
  }else{
    items='<p class="full-copy">可用天赋点 3 · 每章首次到达 15 / 40 / 70 波各得 1 点（共两章）。重置需要 3 永久点。</p>'
      +'<div class="full-tree">'+talentNodes.map(([name,desc,ico,state],index)=>'<article class="full-card '+(index<3?"active":"")+'" style="--accent:'+["#eb8881","#76d9ad","#8ba9ef","#e5d3bb"][index%4]+'">'+icon(ico)+'<small>节点 '+String(index+1).padStart(2,"0")+' · '+state+'</small><h3>'+name+'</h3><p>'+desc+'</p><button type="button" class="'+(index<3?"full-secondary":"full-cta")+'" data-review-action="talent">'+(index<3?"已学习":index<6?"学习 · 消耗 1 点":"等待前置")+'</button></article>').join("")+'</div>'
      +'<footer class="full-actions"><button type="button" class="full-danger" data-review-action="reset">重置天赋 · 3 永久点</button></footer>';
  }
  return root+tabs+items+actions("确认配置（预览）","lobby","返回大厅","lobby")+'</div>';
}

function chapterPage(){
  const specs=[
    {num:"01",name:"残响回廊",subtitle:"扇形弹幕 · 锁向冲锋",desc:"从赤晶弹道入门，穿过交叉火线。",unlock:"已开启",record:"最高 12 / 70 波 · 试炼未首通",tint:"#e9bc86",bonus:"15 波试炼首通 +5 · 70 波首通 +15"},
    {num:"02",name:"折光庭院",subtitle:"三向折射 · 高抗晶阵",desc:"绿蓝弹道交织，后期需在折射弹幕间寻找通路。",unlock:"完成第一章 15 波试炼解锁",record:"等候首章试炼",tint:"#7ed6d1",bonus:"15 波试炼首通 +8 · 70 波首通 +20"}
  ];
  return '<div class="full-panel">'+title("选择远征章节","两章共享永久成长；金币和当局强化独立结算。","lobby")
    +'<div class="full-grid" style="--columns:2">'+specs.map((c,index)=>'<article class="full-card '+(index?"locked":"active")+'" style="--accent:'+c.tint+'"><small>CHAPTER '+c.num+' · '+c.unlock+'</small><h3 style="font-size:25px">'+c.name+'</h3><p>'+c.subtitle+'</p><p>'+c.desc+'</p><p>'+c.record+'</p><p>'+c.bonus+'</p><button type="button" class="'+(index?"full-secondary":"full-cta")+'" '+(index?"disabled":"data-review-to=\"color-select\"")+'>选择章节</button></article>').join("")+'</div>'
    +'<p class="full-copy">第一章第 15 波试炼解锁第二章；两章完整章节长度均为 70 波。</p>'+actions("以第一章继续","color-select","回到大厅","lobby")+'</div>';
}

function colorPage(){
  const list=[["r","赤焰晶核","红色增伤 ×1.2","更偏向红色火力；敌方对应抗性较高。","#f08480"],["g","翠光晶核","提升普攻频率","按当前绿色占比加速普攻，不影响技能冷却。","#76dbad"],["b","苍蓝晶核","命中降低攻速","蓝色命中减敌人攻速，不降低敌方移动速度。","#85a6ef"]];
  return '<div class="full-panel">'+title("选择初始主色","免费的远征起始倾向 · 当前样例选择红色晶核","lobby")
    +'<div class="full-grid" style="--columns:3">'+list.map(([ico,name,power,desc,color],index)=>'<button type="button" class="full-card '+(!index?"active":"")+'" data-review-action="color" style="--accent:'+color+';text-align:left">'+icon(ico)+'<small>起始倾向 '+(index===0?"已选择":"选择")+'</small><h3>'+name+'</h3><p>'+power+'</p><p>'+desc+'</p><span class="full-pill">红</span><span class="full-pill">绿</span><span class="full-pill">蓝</span></button>').join("")+'</div>'
    +'<p class="full-copy">基础颜色权重为主色 4、其他颜色各 1；之后再叠加永久属性与局内属性。颜色占比不等于技能解锁状态。</p>'+actions("开始远征","battle","返回章节","chapter-select")+'</div>';
}

function tutorialPage(step){
  const slides=[
    ["移动与接敌","拖动左侧晶核摇杆，走位避开敌方弹幕。","普攻默认自动瞄准。蓝色虚线提示进攻范围之外的敌人。","先用走位贴近目标，再利用自动火力清波。","◈"],
    ["自动 / 手动攻击","右下大按钮可点按单发、长按连射。","点击按钮上方切换自动或手动；自动是默认模式。","左手可持续移动，右手同时连射并释放技能。","⇄"],
    ["战技、商店与成长","炸弹与波是主动技能；购买解锁当局释放资格。","达成击杀配额自动接续下一波，可进商店购买或刷新。","里程碑永久成长保留；死亡不发终局结算点。","✦"]
  ];
  const [name,lead,a,b,glyph]=slides[step];
  return '<div class="full-panel narrow">'+title("新手引导 · "+(step+1)+" / 3",name,"lobby")
    +'<section class="full-hero"><div class="hero-glyph">'+glyph+'</div><h2>'+lead+'</h2><p>'+a+'</p><p>'+b+'</p></section>'
    +'<div class="full-meter"><i style="width:'+Math.round((step+1)/3*100)+'%"></i></div>'
    +'<div class="full-actions"><button class="full-secondary" data-review-to="battle">跳过</button><button class="full-cta" data-review-to="'+(step<2?"tutorial-"+(step+2):"battle")+'">'+(step<2?"下一步":"开始体验")+'</button></div></div>';
}

function modalPage(key){
  const common='<div class="full-panel narrow">';
  const simple=(heading,subtitle,copy,buttons)=>common+title(heading,subtitle,"battle")+'<p class="full-copy">'+copy+'</p><div class="full-grid" style="--columns:2">'+buttons+'</div></div>';
  if(key==="pause") return simple("已暂停","第 12 / 70 波 · 残响回廊","战斗在菜单期间停止。最近检查点保留当波交易与进度。",
    '<button class="full-cta" data-review-to="battle">继续战斗</button><button class="full-secondary" data-review-to="lobby">返回大厅</button><button class="full-secondary" data-review-to="settings">声音与显示设置</button><button class="full-secondary" data-review-to="help">玩法说明</button><button class="full-secondary" data-review-to="rebirth">转生 · 完成 5 波可用</button><button class="full-danger" data-review-to="abandon">放弃试炼</button>');
  if(key==="rebirth") return simple("转生结算","放弃当轮剩余波次，兑换已通过波数。","当前已完成 11 波。预览示例兑换 11 永久点；结算后回到大厅，永久点与当局金币分离。",
    '<button class="full-secondary" data-review-to="pause">再想一想</button><button class="full-cta" data-review-to="lobby">确认转生 · 预览大厅</button>');
  if(key==="abandon") return simple("放弃这次试炼？","确认前可返回继续战斗。","本局金币和临时强化会清空，不获得终局点数；已有永久成长和解锁保留。",
    '<button class="full-secondary" data-review-to="pause">继续试炼</button><button class="full-danger" data-review-to="death">确认放弃 · 查看结束画面</button>');
  if(key==="help") return '<div class="full-panel">'+title("用颜色理解战场","图标、色名和文字搭配，不只依赖颜色。","battle")
    +'<div class="full-grid" style="--columns:2">'+[
      ["r","红","红伤 ×1.2；红色敌人对应抗性较高。","#f08480"],["g","绿","依据当前占比提高普攻频率，不影响技能冷却。","#77d8a7"],
      ["b","蓝","命中降低敌人攻速 2 秒，不降低移动速度。","#84a5ee"],["k","黑","三色接近时黑化；黑抗独立计算，不表示第四种占比。","#cbc8d9"]
    ].map(([ico,label,desc,tint])=>'<article class="full-card" style="--accent:'+tint+'">'+icon(ico)+'<small>属性提示 · '+label+'</small><h3>'+label+'</h3><p>'+desc+'</p></article>').join("")+'</div>'
    +'<p class="full-copy">自动瞄准 360 单位内目标。手动移动优先于自动靠近；自动火力可随时切为手动点射或长按连射。</p>'+actions("返回战斗","battle","设置","settings")+'</div>';
  if(key==="settings") return '<div class="full-panel full-settings">'+title("声音与显示","用户偏好 · 此页面为独立预览，不修改正式设置。","pause")
    +'<div class="full-grid" style="--columns:2">'+[
      ["音乐音量","75%","连续战斗背景音乐"],["音效音量","100%","普攻、战技和界面反馈"]
    ].map(([name,value,desc])=>'<article class="full-card"><small>音频设置</small><h3>'+name+' <span class="settings-value">'+value+'</span></h3><p>'+desc+'</p><input type="range" min="0" max="100" value="'+parseInt(value)+'" data-demo-range aria-label="'+name+'"></article>').join("")
    +'<article class="full-card"><small>画面</small><h3>攻击范围提示</h3><p>开场显示 / 始终显示 / 关闭</p><button class="full-secondary" data-demo-cycle>当前：开场显示</button></article>'
    +'<article class="full-card"><small>性能</small><h3>低特效模式</h3><p>减少非必要粒子反馈。</p><button class="full-secondary" data-demo-toggle aria-pressed="false">低特效：关闭</button></article>'
    +'</div><footer class="full-actions"><button class="full-secondary" data-review-to="tutorial">重看新手引导</button><button class="full-cta" data-review-to="pause">保存并返回</button></footer></div>';
  if(key==="save-warning") return '<div class="full-panel narrow">'+title("发现存档备份","旧版本存档与当前进度不一致。","pause")
    +'<div class="storage-demo">发现可能可用的上一份进度副本。正式界面先显示检查结果；确认恢复后才执行替换。</div><p class="full-copy">恢复会以备份覆盖当前档案。取消不会清空数据。此原型按钮仅用于演示提示层，不会读写玩家存档。</p><div class="full-actions"><button class="full-secondary" data-review-to="battle">取消 · 保留当前档案</button><button class="full-cta" data-review-action="demo-feedback">确认恢复备份</button></div><output class="full-status" aria-live="polite"></output></div>';
  if(key==="save-readonly") return '<div class="full-panel narrow">'+title("存档只读保护","迁移写入失败 · 原始数据保留。","pause")
    +'<div class="storage-demo">旧档迁移写入失败，原进度保留；当前只读。请释放空间后重启重试。</div><p class="full-copy">继续以安全只读状态浏览；重试保存不删除存档、不改变键名。重启后再重新检查。</p><div class="full-actions"><button class="full-secondary" data-review-to="help">查看帮助</button><button class="full-cta" data-review-action="demo-feedback">重试保存</button></div><output class="full-status" aria-live="polite"></output></div>';
  return "";
}

function resultPage(key){
  if(key==="death") return '<div class="full-panel narrow">'+title("本次试炼结束","被击败 · 当前章节进度不会变成首通。","lobby")
    +'<section class="full-hero">'+icon("k","full-hero-gem")+'<h2>残响回廊 · 第 12 波</h2><p>死亡结算 0 点</p></section>'
    +'<div class="full-grid" style="--columns:2">'+card("永久进度","属性、已领取里程碑、装备和天赋保留。",{tag:"保留",iconName:"point",accent:"#e5c181",buttonLabel:"查看永久成长",target:"growth-core"})
    +card("当局进度","金币和临时成长不兑换终局点。检查点继续按正式规则处理。",{tag:"本局",iconName:"coin",accent:"#8e9cb1",buttonLabel:"查看暂停菜单",target:"pause"})+'</div>'+actions("回到大厅","lobby","复看转生","rebirth")+'</div>';
  if(key==="trial-clear") return '<div class="full-panel narrow">'+title("试炼达成","残响回廊 · 第 15 波里程碑","lobby")
    +'<section class="full-hero">'+icon("point","full-hero-gem")+'<h2>回廊之心已击败</h2><p>第一章试炼达成 · 首次试炼奖励 +5 永久属性点</p><p>庭院章节已解锁 · 远征仍可继续至 70 波</p></section>'
    +'<div class="full-banner" style="position:static">✦ 试炼里程碑 · 解锁内容写入持久进度 <span>+5 永久点（首通）</span></div>'
    +actions("继续后续远征","battle","选择章节","chapter-select")+'</div>';
  return '<div class="full-panel narrow">'+title("远征贯穿 · 70 / 70","残响回廊最终结算 · 回廊终响","lobby")
    +'<section class="full-hero">'+icon("point","full-hero-gem")+'<h2>回廊终响</h2><p>完成 70 波 · 结算 70 永久属性点</p><p>首次完成再得 +15 点 · 奖励分别展示</p></section>'
    +'<div class="full-grid" style="--columns:2">'+card("章节记录","已保存首次通关与本轮纪录。",{tag:"首通",iconName:"core",accent:"#e3c18b"})
    +card("下一步","回大厅使用永久点调整晶核、战技和抗性。",{tag:"构筑",iconName:"point",accent:"#91c9d8",buttonLabel:"打开晶核成长",target:"growth-core"})+'</div>'+actions("返回大厅","lobby","再看远征构筑","build-equipment")+'</div>';
}

function renderReview(key){
  if(key==="lobby" || key==="battle" || key==="battle-manual" || key==="shop" || key==="shop-sold" || key==="shop-poor") return;
  if(key==="chapter-select") return chapterPage();
  if(key==="color-select") return colorPage();
  if(key.startsWith("growth-")) return permanentPage(key);
  if(key.startsWith("build-")) return buildPage(key);
  if(key==="tutorial" || key==="tutorial-2" || key==="tutorial-3") return tutorialPage(key==="tutorial"?0:key==="tutorial-2"?1:2);
  if(["pause","settings","help","rebirth","abandon","save-warning","save-readonly"].includes(key)) return modalPage(key);
  if(["death","trial-clear","expedition-clear"].includes(key)) return resultPage(key);
  if(key==="wave-unlocked") return resultPage("trial-clear");
  return "";
}

function loadReview(key,{writeHash=true}={}){
  if(!reviewGroups.some(group=>group.items.some(item=>item[0]===key))) key="battle";
  reviewSelect.value=key;
  if(writeHash) history.replaceState(null,"",location.pathname+location.search+"#"+encodeURIComponent(key));
  byId("dialog").hidden=true;
  if(key==="lobby" || key==="battle" || key==="battle-manual" || key.startsWith("shop")){
    reviewLayer.hidden=true;
    reviewLayer.replaceChildren();
    showScreen(key.startsWith("shop")?"shop":key==="lobby"?"lobby":"battle");
    if(key==="battle-manual"){
      autoAttack=false;
      byId("attackMode").setAttribute("aria-pressed","false");
      byId("modeLabel").textContent="手动";
    }else if(key==="battle"){
      autoAttack=true;
      byId("attackMode").setAttribute("aria-pressed","true");
      byId("modeLabel").textContent="自动";
    }
    if(key==="shop-sold"){
      offers[0]=null;
      updateShop("示例状态 · 已购槽位不会立即补货");
    }else if(key==="shop-poor"){
      coins=6;
      updateShop("示例状态 · 金币不足仍可查看货架");
    }
    return;
  }
  showScreen("battle");
  autoAttack=true;
  byId("attackMode").setAttribute("aria-pressed","true");
  byId("modeLabel").textContent="自动";
  reviewLayer.innerHTML=renderReview(key);
  reviewLayer.hidden=!reviewLayer.innerHTML;
}

reviewSelect.addEventListener("change",()=>loadReview(reviewSelect.value));
reviewLayer.addEventListener("click",event=>{
  const destination=event.target.closest("[data-review-to]");
  if(destination){loadReview(destination.dataset.reviewTo);return;}
  const action=event.target.closest("[data-review-action]");
  if(!action) return;
  const feedback=reviewLayer.querySelector(".full-status");
  if(action.dataset.reviewAction==="demo-feedback" && feedback) feedback.textContent="演示状态：不读写存档；玩家数据仍由正式游戏保存。";
  else if(action.dataset.reviewAction==="upgrade") action.textContent="已选择 · 预览未提交";
  else if(action.dataset.reviewAction==="talent") action.textContent="已切换节点预览";
  else if(action.dataset.reviewAction==="equip") action.textContent=action.textContent.includes("已装配")?"点击以卸下":"已选择 · 预览未提交";
  else if(action.dataset.reviewAction==="reset") action.textContent="演示状态：确认后返还本页模拟点数";
  else if(action.dataset.reviewAction==="color"){
    reviewLayer.querySelectorAll('[data-review-action="color"]').forEach(card=>card.classList.remove("active"));
    action.classList.add("active");
  }
});
reviewLayer.addEventListener("input",event=>{
  if(!event.target.matches("[data-demo-range]")) return;
  const output=event.target.closest(".full-card").querySelector(".settings-value");
  if(output) output.textContent=event.target.value+"%";
});
reviewLayer.addEventListener("click",event=>{
  const cycle=event.target.closest("[data-demo-cycle]");
  if(cycle){const values=["开场显示","始终显示","关闭"];const next=(values.indexOf(cycle.textContent.replace("当前：",""))+1)%values.length;cycle.textContent="当前："+values[next];}
  const toggle=event.target.closest("[data-demo-toggle]");
  if(toggle){const enabled=toggle.getAttribute("aria-pressed")!=="true";toggle.setAttribute("aria-pressed",String(enabled));toggle.textContent="低特效："+(enabled?"开启":"关闭");}
});

document.querySelectorAll("[data-screen]").forEach(button=>button.addEventListener("click",()=>{
  reviewLayer.hidden=true;
  if(reviewSelect) reviewSelect.value=button.dataset.screen;
  history.replaceState(null,"",location.pathname+location.search+"#"+button.dataset.screen);
}));

function restoreReviewRoute(){
  const key=decodeURIComponent(location.hash.slice(1));
  if(reviewGroups.some(group=>group.items.some(item=>item[0]===key))) loadReview(key,{writeHash:false});
  else loadReview("battle",{writeHash:false});
}
restoreReviewRoute();
