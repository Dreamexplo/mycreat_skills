#!/usr/bin/env node
/**
 * cli.js — 试卷排版命令行工具（批量模式）
 *
 * 用法：
 *   node cli.js -i 输入.docx -o 输出.docx -t 高中/地理
 *   node cli.js -i 输入.txt  -o 输出.docx -t 初中/数学 --no-end-mark
 *
 * 选项：
 *   -i, --input   输入文件（.docx / .txt / .md）
 *   -o, --output  输出文件（.docx，默认：排版_<输入名>.docx）
 *   -t, --template 模板（学段/学科，如 高中/地理，默认：高中/综合）
 *       --no-end-mark  不输出"— 试卷结束 —"标记
 *   -h, --help     帮助
 */

const fs = require("fs");
const path = require("path");

const { parseDocx, parseText } = require("./engine/docx-parser");
const { generateFormattedDocx } = require("./engine/formatter");

function usage() {
  console.log(`
试卷排版命令行工具 v2
用法:
  node cli.js -i 输入.docx -o 输出.docx -t 高中/地理
选项:
  -i, --input     输入文件（.docx / .txt / .md）  [必填]
  -o, --output    输出文件（.docx）
  -t, --template  模板（学段/学科，如 高中/地理） [默认: 高中/综合]
      --no-end-mark  不输出"— 试卷结束—"标记
  -h, --help      显示帮助
`);
}

function parseArgs(argv) {
  const opts = { template: "高中/综合", endMark: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-i" || a === "--input") opts.input = argv[++i];
    else if (a === "-o" || a === "--output") opts.output = argv[++i];
    else if (a === "-t" || a === "--template") opts.template = argv[++i];
    else if (a === "--no-end-mark") opts.endMark = false;
    else if (a === "-h" || a === "--help") { usage(); process.exit(0); }
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.input) { usage(); process.exit(1); }
  if (!fs.existsSync(opts.input)) { console.error(`✗ 输入文件不存在: ${opts.input}`); process.exit(1); }

  const ext = path.extname(opts.input).toLowerCase();
  let parsed;
  if (ext === ".txt" || ext === ".md") {
    parsed = await parseText(fs.readFileSync(opts.input, "utf-8"));
  } else {
    parsed = await parseDocx(opts.input);
  }

  const [level, subject] = opts.template.split("/");
  const styleOpts = { subject: subject || "综合", endMark: opts.endMark };
  console.log(`✓ 解析完成: ${parsed.paragraphs.length} 段, ${parsed.images.length} 张图片`);
  console.log(`✓ 应用模板: ${opts.template}`);

  const buffer = await generateFormattedDocx(parsed, styleOpts);
  const output = opts.output || path.join(path.dirname(opts.input), `排版_${path.basename(opts.input).replace(/\.(docx|txt|md)$/i, "")}.docx`);
  fs.writeFileSync(output, buffer);
  console.log(`✓ 已生成: ${output} (${(buffer.length / 1024).toFixed(1)} KB)`);
}

main().catch(e => { console.error("✗ 处理失败:", e.message); process.exit(1); });
