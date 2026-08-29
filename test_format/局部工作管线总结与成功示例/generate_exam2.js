const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, LevelFormat,
  BorderStyle, WidthType, ShadingType,
  PageNumber, PageBreak, ImageRun
} = require("docx");

// ============================================================
// Configuration
// ============================================================
const FONT_BODY = "SimSun";
const FONT_HEADING = "SimHei";
const FONT_MONO = "Courier New";
const PAGE_WIDTH = 11906; // A4
const PAGE_HEIGHT = 16838;
const MARGIN = 1440;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const MEDIA_DIR = "d:\\XML\\gaozhong_test\\media_temp\\word\\media";
const OUTPUT = "d:\\XML\\gaozhong_test\\地理卷_木笔自研1_精美排版.docx";

// ============================================================
// Helper Functions
// ============================================================
function bodyPara(text, opts = {}) {
  const runs = [];
  if (typeof text === "string") {
    runs.push(new TextRun({ text, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, ...(opts.runOpts||{}) }));
  } else if (Array.isArray(text)) {
    text.forEach(t => {
      if (typeof t === "string") runs.push(new TextRun({ text: t, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, ...(opts.runOpts||{}) }));
      else runs.push(new TextRun({ font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, ...t }));
    });
  }
  return new Paragraph({
    spacing: { line: 360, before: 60, after: 60 },
    indent: opts.indent ? { firstLine: 480 } : undefined,
    alignment: opts.alignment || AlignmentType.LEFT,
    ...(opts.paraOpts||{}),
    children: runs
  });
}

function emptyLine() {
  return new Paragraph({ spacing: { line: 240 }, children: [new TextRun({ text: "", size: 24 })] });
}

// Monospaced diagram lines
function monoLine(text) {
  return new Paragraph({
    spacing: { line: 280, before: 0, after: 0 },
    alignment: AlignmentType.LEFT,
    children: [new TextRun({ text, font: { name: FONT_MONO }, size: 22 })]
  });
}

function monoLineCenter(text) {
  return new Paragraph({
    spacing: { line: 280, before: 0, after: 0 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, font: { name: FONT_MONO }, size: 22 })]
  });
}

function centerPara(text, size = 24, bold = false, color = null) {
  const runOpts = { text, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size, bold };
  if (color) runOpts.color = color;
  return new Paragraph({
    spacing: { line: 320, before: 60, after: 60 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun(runOpts)]
  });
}

function sectionTitle(text) {
  return new Paragraph({
    spacing: { before: 200, after: 100 },
    alignment: AlignmentType.CENTER,
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "2B579A", space: 4 } },
    children: [new TextRun({ text, font: { name: FONT_HEADING, eastAsia: FONT_HEADING }, size: 32, bold: true, color: "2B579A" })]
  });
}

function subHeading(text) {
  return new Paragraph({
    spacing: { before: 180, after: 80, line: 360 },
    alignment: AlignmentType.LEFT,
    children: [new TextRun({ text, font: { name: FONT_HEADING, eastAsia: FONT_HEADING }, size: 26, bold: true })]
  });
}

function q(num, text) {
  return new Paragraph({
    spacing: { line: 360, before: 100, after: 40 },
    children: [
      new TextRun({ text: `${num}. `, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, bold: true }),
      new TextRun({ text, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24 })
    ]
  });
}

function optLine(a, b) {
  return new Paragraph({
    spacing: { line: 320, before: 20, after: 20 },
    indent: { left: 480 },
    children: [
      new TextRun({ text: `A. ${a}`, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24 }),
      new TextRun({ text: `    B. ${b}`, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24 })
    ]
  });
}

function optLine2(c, d) {
  return new Paragraph({
    spacing: { line: 320, before: 20, after: 20 },
    indent: { left: 480 },
    children: [
      new TextRun({ text: `C. ${c}`, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24 }),
      new TextRun({ text: `    D. ${d}`, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24 })
    ]
  });
}

function materialPara(text) {
  return new Paragraph({
    spacing: { line: 360, before: 60, after: 60 },
    indent: { firstLine: 480 },
    children: [new TextRun({ text, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24 })]
  });
}

function imagePara(fileName, width, height) {
  const fp = `${MEDIA_DIR}\\${fileName}`;
  if (!fs.existsSync(fp)) return emptyLine();
  const ext = fileName.split(".").pop();
  return new Paragraph({
    spacing: { before: 100, after: 60 },
    alignment: AlignmentType.CENTER,
    children: [new ImageRun({
      type: ext, data: fs.readFileSync(fp),
      transformation: { width, height },
      altText: { title: fileName, description: fileName, name: fileName }
    })]
  });
}

function imageCaption(text) {
  return centerPara(text, 22, false, "666666");
}

function subQ(num, text, pts) {
  return new Paragraph({
    spacing: { line: 360, before: 100, after: 60 },
    children: [
      new TextRun({ text: `(${num}) `, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, bold: true }),
      new TextRun({ text, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24 }),
      pts ? new TextRun({ text: `（${pts}分）`, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, bold: true }) : null
    ].filter(Boolean)
  });
}

function createTable(headers, rows, colWidths) {
  const totalW = colWidths.reduce((a,b)=>a+b,0);
  const b = { style: BorderStyle.SINGLE, size: 1, color: "333333" };
  const bs = { top: b, bottom: b, left: b, right: b };
  return new Table({
    width: { size: totalW, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      new TableRow({
        children: headers.map((h,i) => new TableCell({
          borders: bs, width: { size: colWidths[i], type: WidthType.DXA },
          shading: { fill: "E8EDF2", type: ShadingType.CLEAR },
          margins: { top: 50, bottom: 50, left: 80, right: 80 },
          verticalAlign: "center",
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: h, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22, bold: true })]
          })]
        }))
      }),
      ...rows.map(row => new TableRow({
        children: row.map((c,i) => new TableCell({
          borders: bs, width: { size: colWidths[i], type: WidthType.DXA },
          margins: { top: 50, bottom: 50, left: 80, right: 80 },
          verticalAlign: "center",
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: String(c), font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22 })]
          })]
        }))
      }))
    ]
  });
}

function answerTable(rows, colWidths, header) {
  const totalW = colWidths.reduce((a,b)=>a+b,0);
  const b = { style: BorderStyle.SINGLE, size: 1, color: "333333" };
  const bs = { top: b, bottom: b, left: b, right: b };
  // header row
  const headerRow = new TableRow({
    children: header.map((h,i) => new TableCell({
      borders: bs, width: { size: colWidths[i], type: WidthType.DXA },
      shading: { fill: "F2F2F2", type: ShadingType.CLEAR },
      margins: { top: 50, bottom: 50, left: 80, right: 80 },
      children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: h, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22, bold: true })]
      })]
    }))
  });
  const dataRows = rows.map(row => new TableRow({
    children: row.map((c,i) => new TableCell({
      borders: bs, width: { size: colWidths[i], type: WidthType.DXA },
      margins: { top: 50, bottom: 50, left: 80, right: 80 },
      children: [new Paragraph({
        children: [new TextRun({ text: String(c), font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22 })]
      })]
    }))
  }));
  return new Table({
    width: { size: totalW, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...dataRows]
  });
}

function scoreTable() {
  const b = { style: BorderStyle.SINGLE, size: 1, color: "000000" };
  const bs = { top: b, bottom: b, left: b, right: b };
  const w = CONTENT_WIDTH;
  const cw = [Math.floor(w*0.16), Math.floor(w*0.16), Math.floor(w*0.16), Math.floor(w*0.16), Math.floor(w*0.16), Math.floor(w*0.16), w - Math.floor(w*0.16)*6];
  const hdr = ["题号", "一", "二", "三", "四", "五", "总分"];
  return new Table({
    width: { size: w, type: WidthType.DXA }, columnWidths: cw,
    rows: [
      new TableRow({
        children: hdr.map((h,i) => new TableCell({
          borders: bs, width: { size: cw[i], type: WidthType.DXA },
          margins: { top: 30, bottom: 30, left: 60, right: 60 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: h, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22 })] })]
        }))
      }),
      new TableRow({
        children: hdr.map((_,i) => new TableCell({
          borders: bs, width: { size: cw[i], type: WidthType.DXA },
          margins: { top: 30, bottom: 30, left: 60, right: 60 },
          children: [new Paragraph({ children: [new TextRun({ text: "", size: 22 })] })]
        }))
      })
    ]
  });
}

// ============================================================
// DOCUMENT CONTENT
// ============================================================
const children = [];

// ==================== 卷头区 ====================
children.push(emptyLine());
children.push(new Paragraph({
  spacing: { before: 200, after: 0 }, alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "高 中 地 理 试 卷", font: { name: FONT_HEADING, eastAsia: FONT_HEADING }, size: 44, bold: true })]
}));
children.push(new Paragraph({
  spacing: { before: 60, after: 200 }, alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "（考试时间：75分钟  试卷满分：100分）", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22, color: "555555" })]
}));

// Student info table
const ib = { style: BorderStyle.SINGLE, size: 1, color: "000000" };
const ibs = { top: ib, bottom: ib, left: ib, right: ib };
children.push(new Table({
  width: { size: CONTENT_WIDTH, type: WidthType.DXA },
  columnWidths: [Math.floor(CONTENT_WIDTH/4), Math.floor(CONTENT_WIDTH/4), Math.floor(CONTENT_WIDTH/4), Math.floor(CONTENT_WIDTH/4)],
  rows: [new TableRow({
    children: ["姓名","班级","学号","座位号"].map(t => new TableCell({
      borders: ibs, width: { size: Math.floor(CONTENT_WIDTH/4), type: WidthType.DXA },
      margins: { top: 40, bottom: 40, left: 80, right: 80 },
      children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: t, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22 })] })]
    }))
  })]
}));
children.push(emptyLine());
children.push(scoreTable());
children.push(emptyLine());

// 注意事项
children.push(bodyPara("注意事项：", { paraOpts: { spacing: { before: 80, after: 40 } }, runOpts: { bold: true } }));
const notices = [
  "本试卷共 __ 页，请考生检查试卷完整性。",
  "选择题用2B铅笔填涂，非选择题用黑色签字笔作答。",
  "综合题须结合图文材料，条理清晰，表达准确。",
  "可使用铅笔在图上作标记辅助答题。",
  "考试结束后，将答题卡交回。"
];
notices.forEach((n, i) => {
  children.push(bodyPara(`${i+1}. ${n}`, { paraOpts: { spacing: { before: 20, after: 20, line: 300 }, indent: { left: 480 } } }));
});

children.push(emptyLine());

// ==================== 第Ⅰ卷 ====================
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(sectionTitle("第Ⅰ卷  选择题（共44分）"));
children.push(bodyPara("一、单项选择题：本大题共11小题，每小题4分，共44分。在每小题给出的四个选项中，只有一项是符合题目要求的。", {
  paraOpts: { spacing: { before: 60, after: 120, line: 360 } }
}));

// --- 材料: 放风筝 ---
children.push(materialPara("放风筝是春季深受人们喜爱的户外活动。北京春季大风日数多，是放风筝的最佳时节。据此完成1～3题。"));

children.push(q(1, "北京春季成为放风筝最佳时节，主要气候原因是（　）"));
children.push(optLine("高温多雨，气流稳定", "大风日多，气压梯度大"));
children.push(optLine2("寒冷干燥，气流下沉", "台风频发，风力强劲"));

children.push(q(2, "北京西北部山地对春季大风的主要影响是（　）"));
children.push(optLine("①形成狭管效应，加速气流  ②阻挡冷空气，减弱风力", "①④"));
children.push(optLine2("③形成地形风道，定向输风  ④增加摩擦，降低风速", "②④"));

children.push(q(3, "北京大气环流与春季大风关联正确的是（　）"));
children.push(optLine("受副高控制，气流辐散", "蒙古高压活跃，冷暖对峙"));
children.push(optLine2("盛行西南季风，水汽充足", "赤道低压北移，对流旺盛"));

// --- 材料: 野鸡脖子 ---
children.push(emptyLine());
children.push(subHeading("阅读以下材料，回答问题4～6"));
children.push(materialPara("材料：野鸡脖子为东北常见蛇类，变温动物，喜近水湿地，主食蛙类；在东北地区4月出眠、10月入冬眠，晴日昼间活跃，雨后更频繁。"));
children.push(imagePara("image1.jpeg", 300, 200));
children.push(imageCaption("虎斑颈槽蛇（俗名野鸡脖子）"));

children.push(q(4, "虎斑颈槽蛇（俗名野鸡脖子）在我国东北地区4月出蛰，10月前后入土冬眠。影响其活动季节节律的主导地理因素是（　）"));
children.push(optLine("光照长短", "气温变化"));
children.push(optLine2("降水多少", "风力大小"));

children.push(q(5, "在东北平原，野鸡脖子最容易出现在下列哪种土地利用类型附近（　）"));
children.push(optLine("旱地麦田", "沼泽、稻田、河漫滩"));
children.push(optLine2("针叶林山顶", "城镇硬化路面"));

children.push(q(6, "野外调查显示：野鸡脖子在晴朗白天活动频繁，但闷热阴天、傍晚、雨后也会大量外出。下列解释最合理的是（　）"));
children.push(optLine("白天活动只为晒太阳取暖", "雨后空气湿度大，便于隐蔽"));
children.push(optLine2("闷热时段蛙类活跃，蛇外出捕食", "阴天躲避鸟类天敌，才敢活动"));

// --- 材料: 翠鸟 ---
children.push(emptyLine());
children.push(subHeading("阅读以下材料，回答问题7～9"));
children.push(materialPara("材料：近年来，城市内河整治、湿地修复工程显著改善了水质，曾经消失多年的普通翠鸟重新在城市公园、河道出现。翠鸟营巢于水岸土坡洞穴，拒绝对污染严重、植被破坏、岸线硬化的环境。据此完成下面小题。"));
children.push(imagePara("image2.jpeg", 300, 225));
children.push(imageCaption("普通翠鸟（Alcedo atthis）"));

children.push(q(7, "翠鸟重新回归城市水域，最直接说明城市水环境（　）"));
children.push(optLine("径流总量增大", "水体污染减轻"));
children.push(optLine2("流速明显加快", "蒸发量增加"));

children.push(q(8, "下列城市河道改造方式，最有利于翠鸟长期生存的是（　）"));
children.push(optLine("全段硬化堤岸，修建水泥护坡", "清除全部岸边树木，扩大视野"));
children.push(optLine2("保留土坡岸线与原生植被，禁止过度清淤", "大量投放饵料，提高鱼类密度"));

children.push(q(9, "翠鸟成为湿地健康指示物种，主要原因不包括（　）"));
children.push(optLine("位于食物链较高位置，对污染富集敏感", "捕食依赖清澈水体，生态阈值狭窄"));
children.push(optLine2("繁殖依赖自然岸坡，生境要求单一", "分布范围广、适应能力极强"));

// --- Questions 10-11 ---
children.push(emptyLine());
children.push(subHeading("阅读以下材料，回答问题10～11"));
children.push(materialPara("材料：某城市依托Unity/Unreal游戏引擎搭建三维数字城市模型，结合GIS地理信息系统叠加地形、交通、植被图层，接入AI算法进行动态模拟，可实现城市规划推演、灾害应急演练等应用。"));

children.push(q(10, "下列关于该数字城市系统的叙述，正确的是（　）"));
children.push(optLine("游戏引擎仅负责视觉渲染，无法模拟地理空间的地形要素", "GIS的核心功能是制作游戏场景，不具备空间分析能力"));
children.push(optLine2("AI算法能结合地理数据，预测城市内涝等空间问题", "数字城市模型与真实地理环境无关，仅用于娱乐"));

children.push(q(11, "基于真实地理数据，科研团队利用Unreal游戏引擎构建区域数字孪生体，叠加GIS空间分析，并通过AI深度学习识别土地利用类型。下列说法正确的是（　）"));
children.push(optLine("数字城市模型采用随机坐标，与真实经纬度无关", "GIS可叠加植被、水系、建设用地图层，进行生态承载力评价"));
children.push(optLine2("游戏引擎只能制作游戏，不能用于地理场景可视化", "AI识别土地利用类型，不需要遥感影像等数据源"));

// ==================== 第Ⅱ卷 ====================
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(sectionTitle("第Ⅱ卷  非选择题（共56分）"));
children.push(emptyLine());

// ==================== Q12: 京密引水渠 ====================
children.push(new Paragraph({
  spacing: { before: 120, after: 60 },
  children: [
    new TextRun({ text: "12. ", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 28, bold: true }),
    new TextRun({ text: "阅读图文材料，完成下列要求。（22分）", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 28, bold: true })
  ]
}));

children.push(materialPara("材料一 京密引水渠是北京市重要的输水通道，始建于1960年，全长约110公里，自密云水库引水，途经怀柔、顺义、昌平，最终抵达海淀玉渊潭，兼具供水、灌溉、生态补给等多重功能。该水渠穿行于燕山南麓洪积扇、华北平原北部、城郊过渡带等多种地貌单元，沿线地势西高东低，渠床多为土质结构，部分河段与永定河故道平行。近年来，随着北京城市扩张、产业升级及生态保护需求提升，京密引水渠面临水体污染、渗漏损耗、生态功能退化等问题，其治理与优化成为区域可持续发展的关键议题。"));

children.push(emptyLine());
children.push(bodyPara("材料二", { paraOpts: { spacing: { before: 80, after: 20 }, alignment: AlignmentType.CENTER } }));

children.push(imagePara("image3.png", 520, 430));

children.push(emptyLine());
children.push(imageCaption("图1  京密引水渠沿线地形与水系分布示意图"));

children.push(emptyLine());
children.push(bodyPara("材料三", { paraOpts: { spacing: { before: 80, after: 20 }, alignment: AlignmentType.CENTER } }));

children.push(monoLineCenter("渠内水体"));
children.push(monoLineCenter("│"));
children.push(monoLineCenter("↓"));
children.push(monoLineCenter("+──────────────────────────────+"));
children.push(monoLineCenter("│ 土质渠床（砂质粘土/洪积物）    │"));
children.push(monoLineCenter("│   ↙ 渗漏    ↘                │"));
children.push(monoLineCenter("│ 地下水补给   沿线土壤入渗      │"));
children.push(monoLineCenter("+──────────────────────────────+"));
children.push(monoLineCenter("地下水位抬升"));
children.push(emptyLine());
children.push(imageCaption("图2  京密引水渠某河段土质渠床剖面及渗漏示意"));

children.push(emptyLine());
children.push(subQ("1", "京密引水渠自东北向西南输水，却选择“西高东低”的地势布局，请从地形地貌与水资源利用效率的角度，分析该设计的地理合理性。", 6));
children.push(subQ("2", "土质渠床是京密引水渠的典型特征，结合图2，说明渠床渗漏对沿线区域地理环境的“双重影响”，并解释其形成的自然原因。", 8));
children.push(subQ("3", "近年来，京密引水渠部分河段推行“生态护岸”（采用植被、透水材料替代混凝土硬化岸坡），同时在渠畔规划建设“线性森林公园”。请从水文、生态、人文三个维度，分析该举措对北京城市可持续发展的作用。", 8));

// ==================== Q13: 花粉过敏 ====================
children.push(new Paragraph({ children: [new PageBreak()] }));

// Fix the section title typo
children.push(new Paragraph({
  spacing: { before: 120, after: 60 },
  children: [
    new TextRun({ text: "13. ", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 28, bold: true }),
    new TextRun({ text: "阅读图文材料，完成下列要求。（22分）", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 28, bold: true })
  ]
}));

children.push(materialPara("材料一 花粉过敏是特应性个体接触变应原花粉后引发的免疫性疾病，与花粉浓度、植被类型、人体特征及环境要素密切相关。B市春季花粉过敏高发，地处暖温带半湿润大陆性季风气候区，春季降水偏少、大风日数多。图1为B市及周边植被与地形示意图；图2为B市春季（3～5月）花粉浓度日变化统计图；图3为B市2015～2020年春季花粉浓度年际变化统计图。"));

children.push(emptyLine());

// Figure 1 - text-based diagram
children.push(emptyLine());
children.push(monoLineCenter("                        燕山山地"));
children.push(monoLineCenter("                    ▲▲▲▲▲▲▲▲▲▲▲▲▲"));
children.push(monoLineCenter("                    ▲              ▲"));
children.push(monoLineCenter("                    ▲  柏科/松科分布区"));
children.push(monoLineCenter("                    ▲"));
children.push(monoLineCenter("                    ▲  防风林带"));
children.push(monoLineCenter("西北 ──────────────────────────────── 东南"));
children.push(monoLineCenter("风向 ───→       中心城区 ◆◆◆◆"));
children.push(monoLineCenter("                   □□□□"));
children.push(monoLineCenter("                   郊区农田与混交林"));
children.push(monoLineCenter("                   ▨▨▨▨▨▨▨▨▨▨▨▨"));
children.push(monoLineCenter("                       西山山地"));
children.push(monoLineCenter("                    ▲▲▲▲▲▲▲▲▲▲▲▲▲"));

children.push(emptyLine());
children.push(new Paragraph({
  spacing: { line: 280 }, alignment: AlignmentType.LEFT, indent: { left: 480 },
  children: [new TextRun({ text: "图例：▲ 山地丘陵  □ 中心城区  ▨ 郊区平原与农田  ◆ 杨柳科致敏树种集中区  柏科/松科致敏林区  防护林隔离带  → 春季主导风向（西北→东南）", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 20, color: "666666" })]
}));
children.push(emptyLine());
children.push(imageCaption("图1  B市地形与主要致敏植被分布示意图"));

children.push(emptyLine());

// Figure 2 - pollen data table
children.push(createTable(
  ["时间", "02时", "06时", "10时", "12时", "14时", "16时", "18时", "22时"],
  [["浓度", "110", "180", "460", "630", "670", "590", "380", "190"]],
  [900, 650, 650, 650, 650, 650, 650, 650, 650]
));
children.push(emptyLine());
children.push(imageCaption("图2  B市春季花粉浓度日变化（单位：粒/1000mm²）"));

children.push(emptyLine());

// Figure 3
children.push(createTable(
  ["年份", "2015", "2016", "2017", "2018", "2019", "2020"],
  [["浓度", "1480", "1210", "1040", "890", "401", "2135"]],
  [1000, 850, 850, 850, 850, 850, 850]
));
children.push(emptyLine());
children.push(imageCaption("图3  2015～2020年B市春季平均花粉浓度（单位：粒/1000mm²）"));

children.push(emptyLine());
children.push(materialPara("材料二 体质人类学研究显示，东亚人群中特定基因位点变异显著增加花粉过敏风险，其高频分布与早期农业定居、人类迁徙及自然选择相关。同时，城市化进程中生活方式的改变，进一步影响人群过敏患病率。"));
children.push(materialPara("材料三 城乡规划视角下，B市春季花粉过敏存在显著空间差异：中心城区建筑密集、通风差，高致敏性风媒植物（如圆柏、杨树）占比高；郊区以农田、涵养林为主，植被类型更丰富。此外，城市绿化中“外来致敏树种引进”与“本土低致敏植被修复”并行，对花粉过敏产生双重影响。文化层面，传统“踏青”活动与春季花粉高发期重叠，增加人群暴露风险。"));

children.push(emptyLine());
children.push(subQ("1", "描述图2中B市春季花粉浓度的日变化特征，并从气候条件与植物生理活动角度分析其原因。", 6));
children.push(subQ("2", "归纳图3中2015～2020年B市花粉浓度的变化特点，并说明其对城市公共卫生安全的影响。", 4));
children.push(subQ("3", "从地形、气候、风场、城乡下垫面差异等角度，分析B市中心城区花粉过敏患病率高于郊区的原因。", 6));
children.push(subQ("4", "从城市规划、绿化管理、市政工程、技术防控等方面，为B市春季花粉综合防治提出合理化措施。", 6));

// ==================== Q14: 桌游 ====================
children.push(new Paragraph({ children: [new PageBreak()] }));

children.push(new Paragraph({
  spacing: { before: 120, after: 60 },
  children: [
    new TextRun({ text: "14. ", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 28, bold: true }),
    new TextRun({ text: "阅读材料，完成以下问题。（12分）", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 28, bold: true })
  ]
}));

children.push(materialPara("材料一 近年来，多款生态环保主题桌游走进地理课堂，某款名为《湿地守护者》的桌游备受欢迎。该桌游以滨海湿地生态系统为游戏版图，通过六边形游戏版图组块还原了湿地、滩涂、养殖塘、城市岸线、入海河流等真实地理场景，设定了湿地生态退化的背景：围垦养殖、污水排放、外来物种入侵、海岸线硬化导致湿地面积萎缩、生物数量锐减、水质恶化。"));

children.push(materialPara("材料二 游戏设计原理：游戏利用湿地生态系统的物质循环、能量流动、信息传输、生态服务功能整合为设计核心，严格遵守生态系统整体性、人地协调等原理，每一种游戏动作都对应真实的湿地生态活动。"));

children.push(materialPara("材料三 游戏运行机制：玩家分别有污染者和环保者两大阵营；游戏设置资源卡（水资源、生物资源、生态资金）、行动卡（退耕还湿、净化水质、种植红树林、拆除硬化海堤、监测物种）、危机卡（赤潮、围垦开发、暴雨洪涝）；环保者需合理使用行动卡，应对危机卡，逐步恢复湿地生态，同时兼顾周边渔业、城市的适度发展，最终以湿地生态指数得分高低决胜负。游戏进入结算环节，湿地生态指数若是为正值则环保者获胜，为负值则污染者获胜。"));

children.push(emptyLine());
children.push(subQ("1", "结合该桌游的设计原理，浅谈你对湿地生态系统特征的认识。", 6));
children.push(subQ("2", "分析桌游中“退耕还湿、种植红树林、净化入海水质”三类行动卡，分别对应解决湿地生态问题的主要作用。", 4));
children.push(subQ("3", "简述此类生态主题桌游应用于地理课堂，对学习生态环境知识的积极作用。", 2));

// ==================== 答题卡区 ====================
children.push(new Paragraph({ children: [new PageBreak()] }));

children.push(new Paragraph({
  spacing: { before: 100, after: 80 }, alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "答  题  卡", font: { name: FONT_HEADING, eastAsia: FONT_HEADING }, size: 36, bold: true })]
}));

children.push(bodyPara("考试科目：地理　　姓名：____________　　班级：____________　　学号：____________", {
  paraOpts: { spacing: { before: 40, after: 160 } }
}));

children.push(subHeading("一、选择题（共44分）"));

// Improved answer card: 题号 row + 答案 row
const mcNums = [1,2,3,4,5,6,7,8,9,10,11];
const cw2 = Math.floor(CONTENT_WIDTH / 6);
const b2 = { style: BorderStyle.SINGLE, size: 1, color: "333333" };
const bs2 = { top: b2, bottom: b2, left: b2, right: b2 };

// Helper for answer card cells
function acCell(text, isHeader = false) {
  return new TableCell({
    borders: bs2, width: { size: cw2, type: WidthType.DXA },
    margins: { top: 40, bottom: 40, left: 40, right: 40 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22, bold: isHeader })]
    })]
  });
}

// Row 1: 题号 + numbers 1-6
children.push(new Table({
  width: { size: CONTENT_WIDTH, type: WidthType.DXA },
  columnWidths: Array(6).fill(cw2),
  rows: [new TableRow({
    children: [acCell("题号", true), ...mcNums.slice(0,5).map(n => acCell(String(n)))]
  })]
}));
children.push(new Table({
  width: { size: CONTENT_WIDTH, type: WidthType.DXA },
  columnWidths: Array(6).fill(cw2),
  rows: [new TableRow({
    children: [acCell("答案", true), ...mcNums.slice(0,5).map(() => acCell(""))]
  })]
}));
children.push(emptyLine());
children.push(new Table({
  width: { size: CONTENT_WIDTH, type: WidthType.DXA },
  columnWidths: Array(6).fill(cw2),
  rows: [new TableRow({
    children: [acCell("题号", true), ...mcNums.slice(5,10).map(n => acCell(String(n))), acCell("")]
  })]
}));
children.push(new Table({
  width: { size: CONTENT_WIDTH, type: WidthType.DXA },
  columnWidths: Array(6).fill(cw2),
  rows: [new TableRow({
    children: [acCell("答案", true), ...mcNums.slice(5,10).map(() => acCell("")), acCell("")]
  })]
}));

children.push(emptyLine());
children.push(subHeading("二、非选择题（共56分）"));

// Answer spaces
["12", "13", "14"].forEach((num, idx) => {
  const heights = idx === 0 ? [3, 4, 4] : idx === 1 ? [3, 2, 3, 3] : [2, 2, 1];
  children.push(new Paragraph({
    spacing: { before: 120, after: 40 },
    children: [new TextRun({ text: `第${num}题（${idx===0?22:idx===1?22:12}分）`, font: { name: FONT_HEADING, eastAsia: FONT_HEADING }, size: 24, bold: true })]
  }));
  const lines = idx === 0 ? 14 : idx === 1 ? 14 : 8;
  children.push(new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [CONTENT_WIDTH],
    rows: [new TableRow({
      children: [new TableCell({
        borders: bs2, width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        margins: { top: 40, bottom: 40, left: 100, right: 100 },
        children: Array(lines).fill(0).map(() => new Paragraph({
          spacing: { line: 340 },
          children: [new TextRun({ text: "______________________________________________________________________", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22 })]
        }))
      })]
    })]
  }));
});

children.push(emptyLine());
children.push(bodyPara("总分：____ / 100分", { paraOpts: { spacing: { before: 100, after: 60 } }, runOpts: { bold: true, size: 28 } }));

// ==================== 参考答案区 ====================
children.push(new Paragraph({ children: [new PageBreak()] }));

children.push(new Paragraph({
  spacing: { before: 100, after: 80 }, alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "参考答案与评分标准", font: { name: FONT_HEADING, eastAsia: FONT_HEADING }, size: 32, bold: true })]
}));

children.push(subHeading("一、选择题（每题4分，共44分）"));

// Answer table
const ansW = Math.floor(CONTENT_WIDTH / 11);
const mcAnswers = ["B", "A", "B", "B", "B", "C", "B", "C", "D", "C", "B"];
children.push(new Table({
  width: { size: CONTENT_WIDTH, type: WidthType.DXA },
  columnWidths: Array(11).fill(ansW),
  rows: [
    new TableRow({
      children: Array.from({length:11}, (_,i) => new TableCell({
        borders: bs2, width: { size: ansW, type: WidthType.DXA },
        margins: { top: 40, bottom: 40, left: 40, right: 40 },
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: String(i+1), font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22 })] })]
      }))
    }),
    new TableRow({
      children: mcAnswers.map(a => new TableCell({
        borders: bs2, width: { size: ansW, type: WidthType.DXA },
        margins: { top: 40, bottom: 40, left: 40, right: 40 },
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: a, font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 22, bold: true, color: "2B579A" })] })]
      }))
    })
  ]
}));

children.push(emptyLine());

// Detailed MCQ answer explanations
const mcExplanations = [
  "1. B  春季为冬夏季风交替期，蒙古—西伯利亚冷高压仍活跃，与陆地回暖低压形成强气压梯度，水平气压梯度力大，风力强劲；短波槽活动频繁，冷暖空气交汇剧烈，天气系统移动快，大风日数多；高空西风急流动量下传，增强近地面风力；植被尚未繁茂，地表摩擦力小，风力衰减弱。",
  "2. A  ①形成狭管效应加速气流、③形成地形风道定向输风，是山地促进大风的因素；②阻挡冷空气、④增加摩擦降低风速是阻碍因素，题干问“主要影响”侧重促进因素。",
  "3. B  北京受季风控制，冬春季节蒙古高压依旧活跃，与回暖低压形成强气压梯度；副高因青藏高原被削弱；西南季风主要影响西南地区；赤道低压影响热带地区。",
  "4. B  蛇是变温动物，东北冬季寒冷漫长必须冬眠，春季升温后出眠，核心控制因素是气温。",
  "5. B  该蛇喜湿、近水、捕食蛙类，湿地与水田是最适宜生境，对应东北湿地广布的区域特征。",
  "6. C  生物活动受食物节律驱动最强。雨后闷热天气蛙类活跃，蛇外出捕食效率最高。",
  "7. B  翠鸟对水质极敏感，重现说明水体污染减轻、生态改善。",
  "8. C  保留自然土坡、原生植被，才能为翠鸟提供筑巢与栖息环境。",
  "9. D  指示物种的特点是适应力不强、对环境变化敏感，D项“分布范围广、适应能力极强”与其特征相反。",
  "10. C  A错：现代游戏引擎可构建高精度地形网格模拟地形要素；B错：GIS核心是空间数据管理与分析；C对：AI融合GIS地理数据进行空间预测；D错：数字城市基于真实地理坐标。",
  "11. B  A错：数字城市匹配真实地理坐标；B对：GIS可多图层叠加进行生态评价；C错：游戏引擎是地理可视化工具；D错：AI分析需依托遥感数据源。"
];
mcExplanations.forEach(ex => {
  children.push(bodyPara(ex, { indent: true }));
});
children.push(subHeading("二、非选择题（共56分）"));

// Q12 answer
children.push(new Paragraph({
  spacing: { before: 100, after: 40 },
  children: [new TextRun({ text: "12. （22分）", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, bold: true })]
}));

children.push(bodyPara("（1）（6分）", { runOpts: { bold: true } }));
children.push(bodyPara("地形地貌角度：沿线位于燕山南麓洪积扇与华北平原过渡带，尽管宏观上地势西高东低而输水渠的流向是东北向西南，但沿线巧借沿途河流，微观上由一段一段的地势下降线拼接而成，可使水渠可依托自然坡度实现自流输水（2分），减少泵站提水的能源消耗，降低工程运营成本；洪积扇地貌地势平坦开阔，且土层深厚，便于水渠开凿与维护（2分）。", { indent: true }));
children.push(bodyPara("水资源利用效率角度：自流布局可避免输水过程中因泵站加压导致的水体蒸发与渗漏加剧（1分），提升水资源输送效率；同时，沿线灌溉区、城市取水口可借助地势差实现便捷取水，优化水资源空间分配（1分）。", { indent: true }));
children.push(bodyPara("【注】此题要注意材料中河流流向和地势走向描述的冲突，以及如何解释冲突。", { indent: true, runOpts: { color: "CC0000", italic: true } }));

children.push(bodyPara("（2）（8分）", { runOpts: { bold: true } }));
children.push(bodyPara("双重影响：", { runOpts: { bold: true } }));
children.push(bodyPara("积极影响：渠床渗漏补给沿线地下水，缓解华北平原北部地下水超采问题，维持地下水位稳定（1分）；渗漏水体滋养沿线植被，改善局部小气候，提升区域生态承载力（1分）。", { indent: true }));
children.push(bodyPara("消极影响：造成水资源损耗，降低输水效率，加剧北京水资源紧张局面（1分）；长期渗漏可能导致渠床塌陷、渠岸侵蚀，增加工程维护成本（1分）。", { indent: true }));
children.push(bodyPara("自然原因：", { runOpts: { bold: true } }));
children.push(bodyPara("土质基础：渠床为疏松的洪积扇沉积物，孔隙度大，透水性强（2分）；", { indent: true }));
children.push(bodyPara("气候条件：北京属于温带季风气候，降水集中且夏季多暴雨，雨水下渗加剧渠床湿润，提升渗漏速率（1分）；", { indent: true }));
children.push(bodyPara("地形因素：沿线地势有微小起伏，局部地段存在坡度差异，导致水体在渠床停留时间不均，渗漏量空间差异显著（1分）。", { indent: true }));

children.push(bodyPara("（3）（8分）", { runOpts: { bold: true } }));
children.push(bodyPara("水文维度：生态护岸的植被与透水材料可减缓地表径流流速，增强下渗（1分），减少渠岸水土流失与渠床淤积（1分）；植被根系能加固渠岸，降低渗漏与坍塌风险（1分）。", { indent: true }));
children.push(bodyPara("生态维度：线性森林公园构建连续的生态廊道，为鸟类、小型哺乳动物提供栖息地，提升区域生物多样性（1分）；植被可吸收污染物、净化空气与水体，改善沿线生态环境质量（1分）。", { indent: true }));
children.push(bodyPara("人文维度：为市民提供休闲、科普、运动的公共空间，提升城市人居环境品质（1分）；通过生态修复工程强化市民水资源保护与生态环保意识（1分）；串联沿线历史文化节点与城市功能区，促进区域协调发展（1分）。", { indent: true }));

// Q13 answer
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(new Paragraph({
  spacing: { before: 80, after: 40 },
  children: [new TextRun({ text: "13. （22分）", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, bold: true })]
}));

children.push(bodyPara("（1）日变化特征与原因（6分）", { runOpts: { bold: true } }));
children.push(bodyPara("特征：昼高夜低，14时前后达峰值，清晨与夜晚浓度低（2分）。", { indent: true }));
children.push(bodyPara("原因：正午气温高、空气干燥，花粉易扬起扩散；白天光照强，植物花粉释放量大；春季午后对流强、风力大，加速花粉传播（4分）。注：任答两点即可。", { indent: true }));

children.push(bodyPara("（2）年际变化特点与影响（4分）", { runOpts: { bold: true } }));
children.push(bodyPara("特点：整体波动下降，2019年最低，2020年剧烈反弹（2分）。", { indent: true }));
children.push(bodyPara("影响：浓度下降有利于减轻过敏；大幅波动增加医疗压力、预警难度、公众健康风险（2分）。", { indent: true }));

children.push(bodyPara("（3）中心城区患病率更高的原因（6分）", { runOpts: { bold: true } }));
const reasons = [
  "地形：西北山地阻挡，中心城区位于山前“滞尘滞粉区”，花粉不易扩散（1分）。",
  "风场：春季西北风将山区、近郊致敏花粉吹向城区（1分）。",
  "城乡环境：中心城区绿化树种单一，杨柳、柏树等强致敏树种密集（1分）。",
  "城市热岛+静风：建筑密集，通风差，花粉积聚滞留（1分）。",
  "人口密集：户外活动多，暴露风险高（1分）。",
  "郊区：植被多样、空间开阔，花粉扩散快，致敏源少（1分）。"
];
reasons.forEach(r => children.push(bodyPara(r, { indent: true })));

children.push(bodyPara("注：任答三点即可。", { indent: true, runOpts: { color: "CC0000", italic: true } }));

children.push(bodyPara("（4）综合防控措施（6分）", { runOpts: { bold: true } }));
const measures = [
  "城乡规划层面：优化城市绿地系统，减少中心城区高致敏树种；学校、医院、居民区周边优先种植无花粉、低致敏乡土树种；建设山地—城区防护林隔离带，阻挡外来花粉输入（2分）。",
  "绿化精细化管理：对杨柳、柏树花期前修剪雄蕊、疏剪花枝，从源头减少花粉；逐步更替老弱致敏树种，推广不育系、无花粉品种（1分）。",
  "市政工程措施：重点区域（学校、商圈、医院）增设喷雾加湿系统，压尘降粉；春季高发期增加道路洒水、洗扫频次，减少花粉二次扬尘；加强公园绿地灌溉保湿，降低花粉飞散率（1分）。",
  "技术防控与监测：科研攻关植物花粉生物抑制剂，花期科学喷施；建立花粉浓度气象预警系统，及时发布健康提示；开展致敏树种基因改良，培育低致敏城市绿化新品（1分）。",
  "公众健康引导：错峰开展踏青活动，避免正午高浓度时段外出；加强健康宣教，提高防护意识（1分）。"
];
measures.forEach(m => children.push(bodyPara(m, { indent: true })));
children.push(bodyPara("注：在公众引导、技术检测、城乡规划、市政管理四个角度任选三个作答即可，角度不够要扣分。", { indent: true, runOpts: { color: "CC0000", italic: true } }));

// Q14 answer
children.push(new Paragraph({
  spacing: { before: 100, after: 40 },
  children: [new TextRun({ text: "14. （12分）", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, bold: true })]
}));

children.push(bodyPara("（1）（6分）", { runOpts: { bold: true } }));
children.push(bodyPara("湿地生态功能：涵养水源、调节气候、维持生物多样性、净化污染物（2分）。", { indent: true }));
children.push(bodyPara("生态系统整体性原理：生态系统各要素相互联系、相互影响，单一要素破坏会引发整体生态退化（2分）。", { indent: true }));
children.push(bodyPara("人地协调发展：人类活动需兼顾生态保护与经济发展，实现区域可持续发展（2分）。", { indent: true }));

children.push(bodyPara("（2）（4分）", { runOpts: { bold: true } }));
children.push(bodyPara("退耕还湿：扩大湿地面积，恢复湿地原生生态系统，增加生物栖息地（1分）。", { indent: true }));
children.push(bodyPara("种植红树林：保护海岸、抵御风浪侵蚀，为生物提供生存环境，防治外来物种入侵（1分）。", { indent: true }));
children.push(bodyPara("净化入海水质：减少水体污染物，缓解水体富营养化，治理水污染（2分）。", { indent: true }));

children.push(bodyPara("（3）（2分）", { runOpts: { bold: true } }));
children.push(bodyPara("创设趣味化、情境化学习场景，将抽象生态知识具象化，便于理解记忆；强化知识实践应用，提升生态问题分析与解决能力；树立生态保护意识，落实人地协调观核心素养（任答2点，每点1分，共2分）。", { indent: true }));

// Footer note
children.push(emptyLine());
children.push(new Paragraph({
  spacing: { before: 200 },
  border: { top: { style: BorderStyle.SINGLE, size: 2, color: "999999", space: 4 } },
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: "— 试卷结束 —", font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24, color: "999999" })]
}));

// ============================================================
// BUILD DOCUMENT
// ============================================================
const doc = new Document({
  styles: {
    default: { document: { run: { font: { name: FONT_BODY, eastAsia: FONT_BODY }, size: 24 } } }
  },
  sections: [{
    properties: {
      page: {
        size: { width: PAGE_WIDTH, height: PAGE_HEIGHT },
        margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: "高中地理试卷", font: { name: FONT_HEADING, eastAsia: FONT_HEADING }, size: 18, color: "999999" })]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "第 ", font: { name: "Times New Roman", eastAsia: FONT_BODY }, size: 18, color: "999999" }),
            new TextRun({ children: [PageNumber.CURRENT], font: { name: "Times New Roman" }, size: 18, color: "999999" }),
            new TextRun({ text: " 页 / 共 ", font: { name: "Times New Roman", eastAsia: FONT_BODY }, size: 18, color: "999999" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], font: { name: "Times New Roman" }, size: 18, color: "999999" }),
            new TextRun({ text: " 页", font: { name: "Times New Roman", eastAsia: FONT_BODY }, size: 18, color: "999999" })
          ]
        })]
      })
    },
    children
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync(OUTPUT, buffer);
  console.log(`Generated: ${OUTPUT}`);
  console.log(`Size: ${(buffer.length / 1024).toFixed(1)} KB`);
});
