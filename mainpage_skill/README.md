# 个人主页模板

一个完全可自定义的个人主页模板，支持清新简约风、游戏漫画风等多种主题风格。通过直观的配置面板，你可以轻松定制所有内容，无需编写代码。

![个人主页预览](https://via.placeholder.com/800x450/4a6fa5/ffffff?text=Personal+Homepage+Preview)

## 特性

- 🎨 **多主题支持**：清新简约、深色模式、游戏漫画风、自然绿色、海洋蓝色
- ⚙️ **可视化配置**：内置配置面板，实时预览更改
- 📱 **完全响应式**：适配桌面、平板和手机
- 🗂️ **模块化内容**：可单独控制每个模块的显示/隐藏
- 🔗 **自定义导航**：灵活添加和管理导航项
- 💾 **本地存储**：配置自动保存到浏览器
- 📤 **导入/导出**：轻松备份和恢复配置
- 🎯 **无AI味设计**：自然、个性化的视觉风格

## 快速开始

### 1. 本地运行

直接将文件下载到本地，用浏览器打开 `mainpage.html` 即可：

```bash
# 克隆或下载项目
git clone <repository-url>
cd resume-builder/mainpage

# 在浏览器中打开
open mainpage.html  # Mac
start mainpage.html # Windows
explorer mainpage.html # Windows 资源管理器
```

### 2. 在线部署

选择以下任一平台，将你的个人主页部署到互联网：

#### 选项一：GitHub Pages（免费）

1. **创建GitHub仓库**
   - 登录 [GitHub](https://github.com)
   - 点击右上角 "+" → "New repository"
   - 仓库名设为 `yourusername.github.io` (替换 yourusername 为你的用户名)
   - 选择公开，初始化时可选添加 README

2. **上传文件**
   ```bash
   # 克隆你的仓库
   git clone https://github.com/yourusername/yourusername.github.io
   cd yourusername.github.io

   # 将 mainpage 文件夹中的所有文件复制到仓库根目录
   cp -r path/to/resume-builder/mainpage/* .

   # 提交并推送
   git add .
   git commit -m "发布个人主页"
   git push origin main
   ```

3. **启用GitHub Pages**
   - 进入仓库 → Settings → Pages
   - Source 选择 "Deploy from a branch"
   - Branch 选择 "main" 或 "master"，文件夹选择 "/ (root)"
   - 保存后等待几分钟，访问 `https://yourusername.github.io`

#### 选项二：Vercel（免费，推荐）

1. **访问 [Vercel](https://vercel.com)**
   - 使用 GitHub 账号登录
   - 点击 "Add New..." → "Project"

2. **导入GitHub仓库**
   - 选择包含个人主页文件的仓库
   - 点击 "Import"

3. **部署配置**
   - 项目名称：自定义（如 personal-homepage）
   - 框架预设：选择 "Other"
   - 根目录：确保指向包含 mainpage.html 的目录
   - 点击 "Deploy"

4. **访问你的主页**
   - 部署完成后，获得一个 `*.vercel.app` 域名
   - 可在项目设置中绑定自定义域名

#### 选项三：Netlify（免费）

1. **访问 [Netlify](https://netlify.com)**
   - 使用 GitHub/GitLab/Bitbucket 账号登录
   - 点击 "Add new site" → "Import an existing project"

2. **拖放部署**
   - 直接将包含个人主页文件的文件夹拖到上传区域
   - 或连接Git仓库自动部署

3. **配置设置**
   - 构建命令：留空（静态站点）
   - 发布目录：`.` (当前目录)
   - 点击 "Deploy site"

4. **自定义域名**
   - 在站点设置 → Domain management 添加自定义域名

## 自定义指南

### 1. 基本配置

打开个人主页，点击右上角的 **"配置"** 按钮，开始自定义：

#### 个人信息
- **姓名**：显示在主页标题和页脚
- **头衔/简介**：显示在姓名下方
- **个人简介**：主页中间的描述文本
- **头像URL**：在线图片链接（支持 JPG、PNG、GIF）

#### 导航栏设置
- **导航项**：JSON格式的导航菜单配置
  ```json
  [
    {"name": "主页", "icon": "home", "section": "home"},
    {"name": "作品集", "icon": "briefcase", "section": "portfolio"}
  ]
  ```
- **自定义导航项名称**：修改两个额外导航项的名称

#### 主题与样式
- **主题风格**：5种预设主题可选
- **主色调**：使用颜色选择器或输入十六进制颜色值
- **字体**：4种字体组合可选

### 2. 内容管理

#### 作品集模块
配置面板中可控制是否显示作品集模块。如需修改作品内容，请编辑 `mainpage.js` 文件中的 `defaultConfig.portfolioItems` 数组。

#### 商品橱窗模块
控制是否显示商品/服务模块。修改内容需编辑 `defaultConfig.shopItems`。

#### 最新动态模块
显示时间线形式的最新动态。修改 `defaultConfig.newsItems`。

#### 技能展示
修改 `defaultConfig.skills` 数组来更新技能列表和熟练度。

#### 社交媒体链接
在配置面板的"社交媒体"部分填写你的账号信息。

### 3. 高级自定义

如需更深入的定制，可直接编辑源代码：

#### 修改默认配置
打开 `mainpage.js`，找到 `defaultConfig` 对象，修改默认值：

```javascript
const defaultConfig = {
    name: '你的名字',
    title: '你的头衔',
    // ... 其他配置
};
```

#### 添加新模块
1. 在 `mainpage.html` 中添加新的 `section`
2. 在 CSS 中为新模块添加样式
3. 在 JavaScript 中添加对应的配置和渲染逻辑

#### 修改主题颜色
编辑 `mainpage.css` 中的 CSS 变量：

```css
:root {
    --primary-color: #你的主色;
    --secondary-color: #你的辅助色;
    /* ... 其他变量 */
}
```

## 配置示例

### 清新简约风（设计师）
```json
{
  "name": "张明",
  "title": "UI/UX设计师 | 插画师",
  "theme": "light",
  "primaryColor": "#8a4caf",
  "showShop": false,
  "portfolioItems": [
    {
      "title": "电商平台UI设计",
      "description": "为知名电商平台设计的全新用户界面",
      "tags": ["UI设计", "用户体验", "Figma"],
      "icon": "palette"
    }
  ]
}
```

### 游戏漫画风（游戏开发者）
```json
{
  "name": "李雷",
  "title": "游戏开发者 | 像素画师",
  "theme": "game",
  "primaryColor": "#ff6b6b",
  "customNav1": "游戏作品",
  "customNav2": "美术画廊",
  "portfolioItems": [
    {
      "title": "2D平台游戏",
      "description": "使用Unity开发的像素风格平台跳跃游戏",
      "tags": ["Unity", "C#", "像素艺术"],
      "icon": "gamepad"
    }
  ]
}
```

### 专业深色风（开发者）
```json
{
  "name": "王芳",
  "title": "全栈开发者 | 技术顾问",
  "theme": "dark",
  "primaryColor": "#3b82f6",
  "showShop": true,
  "shopItems": [
    {
      "title": "全栈开发",
      "price": "￥5,000起",
      "description": "前后端一体化开发，包含数据库设计和API开发",
      "features": ["React/Node.js", "数据库设计", "API开发"]
    }
  ]
}
```

### 使用示例配置文件
我们提供了一个完整的示例配置文件 `example-config.json`，展示了全栈开发者的个人主页配置。你可以：

1. **直接导入**：在配置面板点击"导入配置"，选择 `example-config.json` 文件
2. **参考学习**：查看文件了解配置结构和格式
3. **修改使用**：基于示例文件修改为自己的配置

示例配置文件包含了完整的配置项，展示了如何设置：
- 详细的个人信息和头像
- 自定义导航项名称
- 深色主题和专业配色
- 丰富的作品集和项目经验
- 技能展示和时间线动态
- 自定义区域的高级HTML内容

## 常见问题

### Q: 配置保存后在哪里？
A: 配置保存在浏览器的 LocalStorage 中，键名为 `personalHomepageConfig`。

### Q: 如何重置所有配置？
A: 点击配置面板中的"重置为默认"按钮，或清除浏览器 LocalStorage。

### Q: 可以添加更多主题吗？
A: 可以，在 `mainpage.css` 中添加新的 `[data-theme="your-theme"]` 规则，并在配置面板的 `config-theme` 选择框中添加选项。

### Q: 如何备份我的配置？
A: 点击"导出配置"按钮，会下载一个 JSON 文件。需要恢复时，点击"导入配置"选择该文件。

### Q: 移动端显示不正常？
A: 模板已针对移动端优化。如果遇到问题，请确保浏览器是最新版本，或检查是否有自定义CSS冲突。

### Q: 如何添加更多导航项？
A: 在配置面板的"导航项"JSON数组中添加新的对象，需要指定 `name`、`icon` 和 `section` 属性。

## 技术支持

### 获取帮助
1. **查看源代码**：所有代码都有详细注释
2. **浏览器开发者工具**：按 F12 打开，查看控制台错误信息
3. **联系开发者**：通过主页的联系表单（需配置邮箱）

### 故障排除
- **配置不保存**：检查浏览器是否禁用 LocalStorage
- **图片不显示**：确保图片URL可公开访问，支持 HTTPS
- **样式错乱**：清除浏览器缓存 (Ctrl+F5)
- **功能失效**：检查 JavaScript 控制台是否有错误

### 更新日志
- **v1.0** (2026-04-04)
  - 初始版本发布
  - 支持5种主题风格
  - 可视化配置面板
  - 响应式设计
  - 本地存储与导入/导出

## 贡献与改进

欢迎提交改进建议：

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/improvement`)
3. 提交更改 (`git commit -am 'Add some improvement'`)
4. 推送到分支 (`git push origin feature/improvement`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证。你可以自由地使用、修改和分发代码，包括商业用途。

## 致谢

- 图标来自 [Font Awesome](https://fontawesome.com)
- 字体来自 [Google Fonts](https://fonts.google.com)
- 颜色灵感来自 [Coolors](https://coolors.co)
- 部署平台支持 GitHub Pages, Vercel, Netlify

---

**开始创建你的个人主页吧！** ✨

记住：这个主页是完全属于你的数字空间，用它展示最真实的自己，连接志同道合的人，开启新的机会。

如果有任何问题或建议，欢迎通过配置的联系方式与我交流！