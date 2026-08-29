/**
 * helpers.js — 辅助工具函数（v2）
 *
 * 路径策略：
 *   - 普通运行：默认使用项目目录下的 试卷模板/
 *   - 打包为单文件 EXE（SEA）时：通过环境变量 EXAM_TEMPLATES_DIR 指向解压出的数据目录
 */

const fs = require("fs");
const path = require("path");

/** 模板目录路径（支持 SEA 运行时通过环境变量覆盖） */
const TEMPLATES_DIR = process.env.EXAM_TEMPLATES_DIR || path.join(__dirname, "..", "试卷模板");

/**
 * 获取所有可用模板列表
 * @returns {Array<{level:string, subject:string, path:string, name:string}>}
 */
function getTemplateList() {
  const templates = [];

  if (!fs.existsSync(TEMPLATES_DIR)) return templates;

  // 遍历学段目录（小学、初中、高中、大学）
  const levels = fs.readdirSync(TEMPLATES_DIR, { withFileTypes: true });

  for (const level of levels) {
    if (!level.isDirectory()) continue;
    const levelPath = path.join(TEMPLATES_DIR, level.name);
    const subjects = fs.readdirSync(levelPath, { withFileTypes: true });

    for (const subject of subjects) {
      if (!subject.isDirectory()) continue;
      const subjectPath = path.join(levelPath, subject.name);
      const files = fs.readdirSync(subjectPath);
      const templateFile = files.find(f => f.startsWith("试卷模板_") && f.endsWith(".md"));

      if (templateFile) {
        templates.push({
          level: level.name,
          subject: subject.name,
          path: path.join(subjectPath, templateFile),
          name: `${level.name} · ${subject.name}`,
          fileName: templateFile
        });
      }
    }
  }

  return templates;
}

/**
 * 获取模板内容
 * @param {string} level - 学段
 * @param {string} subject - 学科
 * @returns {string|null}
 */
function getTemplateContent(level, subject) {
  const templatePath = path.join(TEMPLATES_DIR, level, subject);
  if (!fs.existsSync(templatePath)) return null;

  const files = fs.readdirSync(templatePath);
  const templateFile = files.find(f => f.startsWith("试卷模板_") && f.endsWith(".md"));
  if (!templateFile) return null;

  return fs.readFileSync(path.join(templatePath, templateFile), "utf-8");
}

/**
 * 安全清理文件名
 */
function sanitizeFileName(name) {
  return name.replace(/[<>:"/\\|?*]/g, "_");
}

/**
 * 生成唯一文件名前缀
 */
function uniquePrefix() {
  return Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
}

/**
 * 确保目录存在
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  return dirPath;
}

module.exports = {
  getTemplateList,
  getTemplateContent,
  sanitizeFileName,
  uniquePrefix,
  ensureDir,
  TEMPLATES_DIR
};
