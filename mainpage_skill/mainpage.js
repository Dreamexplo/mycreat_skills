/* 个人主页 - 交互脚本 */

// 默认配置
const defaultConfig = {
    // 个人信息
    name: '个人主页',
    title: '前端开发者 | 设计师 | 创意工作者',
    bio: '这里是一个自定义的个人主页，你可以通过右侧的配置面板自定义所有内容。包括导航栏、主题风格、个人信息等。保存后内容将自动更新。',
    avatar: '',

    // 导航栏
    navItems: [
        { name: '主页', icon: 'home', section: 'home' },
        { name: '作品集', icon: 'briefcase', section: 'portfolio' },
        { name: '商品橱窗', icon: 'store', section: 'shop' },
        { name: '最新动态', icon: 'newspaper', section: 'news' },
        { name: '关于我', icon: 'info-circle', section: 'about' },
        { name: '联系方式', icon: 'envelope', section: 'contact' }
    ],
    customNav1: '自定义1',
    customNav2: '自定义2',

    // 主题与样式
    theme: 'light',
    primaryColor: '#4a6fa5',
    fontFamily: "'Inter', 'Noto Sans SC', sans-serif",

    // 内容模块可见性
    showPortfolio: true,
    showShop: true,
    showNews: true,
    showAbout: true,
    showContact: true,

    // 社交媒体
    weibo: '@username',
    github: 'github.com/username',
    email: 'example@email.com',
    website: 'https://example.com',

    // 统计数字
    statProjects: '12',
    statExperience: '5',
    statClients: '48',
    statFollowers: '2.5k',

    // 作品集项目
    portfolioItems: [
        {
            title: '个人主页模板',
            description: '一个可自定义的个人主页模板，支持多种主题和配置选项。',
            tags: ['HTML/CSS', 'JavaScript', '响应式'],
            icon: 'laptop-code'
        },
        {
            title: '移动端应用',
            description: '跨平台的移动应用，提供优秀的用户体验和性能。',
            tags: ['React Native', 'iOS/Android', 'UI/UX'],
            icon: 'mobile-alt'
        },
        {
            title: '数据可视化平台',
            description: '交互式数据可视化工具，支持多种图表类型和实时数据。',
            tags: ['D3.js', 'Vue.js', '数据可视化'],
            icon: 'chart-line'
        }
    ],

    // 商品项目
    shopItems: [
        {
            title: '网站开发',
            price: '￥3,000起',
            description: '定制化网站开发，响应式设计，SEO优化，确保跨浏览器兼容性。',
            features: ['响应式设计', 'SEO优化', '3个月维护']
        },
        {
            title: 'UI/UX设计',
            price: '￥2,000起',
            description: '用户界面与用户体验设计，包含原型设计、交互设计和视觉设计。',
            features: ['原型设计', '设计系统', '用户测试']
        },
        {
            title: '技术咨询',
            price: '￥500/小时',
            description: '提供前端开发、性能优化、技术架构等方面的咨询服务。',
            features: ['技术选型', '代码审查', '性能优化']
        }
    ],

    // 最新动态
    newsItems: [
        {
            date: '2026-04-01',
            title: '发布个人主页模板v1.0',
            description: '全新的个人主页模板上线，支持自定义配置和多种主题风格。',
            tags: ['发布', '更新']
        },
        {
            date: '2026-03-15',
            title: '参加前端技术大会',
            description: '在2026年前端技术大会上分享了关于"现代CSS布局技术"的主题演讲。',
            tags: ['演讲', '会议']
        },
        {
            date: '2026-02-28',
            title: '新项目：数据可视化平台',
            description: '开始开发一个新的数据可视化平台，支持实时数据流和交互式图表。',
            tags: ['项目', '开发中']
        }
    ],

    // 技能
    skills: [
        { name: 'HTML/CSS', level: 95 },
        { name: 'JavaScript', level: 90 },
        { name: 'React', level: 85 },
        { name: 'UI/UX设计', level: 80 }
    ],

    // 关于我文本
    aboutText: `我是一名充满热情的前端开发者，专注于创造美观、实用且高性能的Web应用。拥有5年的开发经验，擅长使用现代前端技术栈。

我的工作哲学是：代码不仅要能运行，还要易于维护、可扩展且高效。我相信好的设计能提升用户体验，而好的代码能确保产品的稳定性。

在业余时间，我喜欢探索新技术、参加技术社区活动，并分享我的知识和经验。`,

    // 自定义区域内容
    custom1Content: `<p>这是一个自定义区域，你可以通过配置面板来修改这里的内容。</p>
<p>例如，你可以在这里添加你的博客文章、项目展示、相册或其他任何你想展示的内容。</p>`,

    custom2Content: `<p>这是第二个自定义区域，同样可以通过配置面板进行个性化设置。</p>
<p>你可以在这里添加更多个性化内容，满足不同的展示需求。</p>`
};

// 当前配置
let currentConfig = { ...defaultConfig };

// 检查自定义区域内容是否有效
function isCustomAreaValid(content, defaultContent) {
    return content && content.trim() !== '' && content !== defaultContent;
}

// 获取自定义区域的默认内容
function getDefaultCustomContent(index) {
    if (index === 1) {
        return `<p>这是一个自定义区域，你可以通过配置面板来修改这里的内容。</p>
<p>例如，你可以在这里添加你的博客文章、项目展示、相册或其他任何你想展示的内容。</p>`;
    } else {
        return `<p>这是第二个自定义区域，同样可以通过配置面板进行个性化设置。</p>
<p>你可以在这里添加更多个性化内容，满足不同的展示需求。</p>`;
    }
}

// DOM 元素缓存
const elements = {
    // 导航
    navMenu: document.getElementById('nav-menu'),
    navToggle: document.getElementById('nav-toggle'),
    navLinks: document.querySelectorAll('.nav-link'),

    // 配置面板
    configPanel: document.getElementById('config-panel'),
    configToggle: document.getElementById('config-toggle'),
    configClose: document.getElementById('config-close'),

    // 主题切换
    themeToggle: document.getElementById('theme-toggle'),

    // 配置表单
    configName: document.getElementById('config-name'),
    configTitle: document.getElementById('config-title'),
    configBio: document.getElementById('config-bio'),
    configAvatar: document.getElementById('config-avatar'),
    configNavItems: document.getElementById('config-nav-items'),
    configCustom1Name: document.getElementById('config-custom1-name'),
    configCustom2Name: document.getElementById('config-custom2-name'),
    configTheme: document.getElementById('config-theme'),
    configPrimaryColor: document.getElementById('config-primary-color'),
    configFontFamily: document.getElementById('config-font-family'),
    configShowPortfolio: document.getElementById('config-show-portfolio'),
    configShowShop: document.getElementById('config-show-shop'),
    configShowNews: document.getElementById('config-show-news'),
    configShowAbout: document.getElementById('config-show-about'),
    configShowContact: document.getElementById('config-show-contact'),
    configWeibo: document.getElementById('config-weibo'),
    configGithub: document.getElementById('config-github'),
    configEmail: document.getElementById('config-email'),
    configWebsite: document.getElementById('config-website'),

    // 配置按钮
    configSave: document.getElementById('config-save'),
    configReset: document.getElementById('config-reset'),
    configExport: document.getElementById('config-export'),
    configImport: document.getElementById('config-import'),
    configImportFile: document.getElementById('config-import-file'),
    exportStaticHtml: document.getElementById('export-static-html'),
    previewHomepage: document.getElementById('preview-homepage'),

    // 内容区域
    heroTitle: document.getElementById('hero-title'),
    heroSubtitle: document.getElementById('hero-subtitle'),
    heroBio: document.getElementById('hero-bio'),
    heroAvatar: document.getElementById('hero-avatar'),
    statProjects: document.getElementById('stat-projects'),
    statExperience: document.getElementById('stat-experience'),
    statClients: document.getElementById('stat-clients'),
    statFollowers: document.getElementById('stat-followers'),
    portfolioGrid: document.getElementById('portfolio-grid'),
    shopGrid: document.getElementById('shop-grid'),
    newsTimeline: document.getElementById('news-timeline'),
    aboutText: document.getElementById('about-text'),
    skillsGrid: document.getElementById('skills-grid'),
    contactInfo: document.getElementById('contact-info'),
    custom1Content: document.getElementById('custom1-content'),
    custom2Content: document.getElementById('custom2-content'),

    // 页脚
    footerName: document.getElementById('footer-name'),
    footerLinks: document.getElementById('footer-links'),
    footerSocial: document.getElementById('footer-social'),

    // 消息表单
    messageForm: document.getElementById('message-form')
};

// 初始化应用
function initApp() {
    loadConfig();
    setupEventListeners();
    renderContent();
    applyTheme();
}

// 加载配置
function loadConfig() {
    const savedConfig = localStorage.getItem('personalHomepageConfig');
    if (savedConfig) {
        try {
            currentConfig = { ...defaultConfig, ...JSON.parse(savedConfig) };
        } catch (e) {
            console.error('Failed to parse saved config:', e);
            currentConfig = { ...defaultConfig };
        }
    }
    updateFormFromConfig();
}

// 保存配置
function saveConfig() {
    localStorage.setItem('personalHomepageConfig', JSON.stringify(currentConfig));
    showNotification('配置已保存！', 'success');
}

// 重置配置
function resetConfig() {
    if (confirm('确定要重置所有配置为默认值吗？这将覆盖当前的所有设置。')) {
        currentConfig = { ...defaultConfig };
        saveConfig();
        updateFormFromConfig();
        renderContent();
        applyTheme();
        showNotification('配置已重置为默认值！', 'success');
    }
}

// 导出配置
function exportConfig() {
    const dataStr = JSON.stringify(currentConfig, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'personal-homepage-config.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification('配置已导出！', 'success');
}

// 导出静态HTML页面
function exportStaticHTML() {
    // 生成静态HTML内容
    const htmlContent = generateStaticHTML();

    // 创建下载
    const dataBlob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'personal-homepage-static.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification('静态页面已导出！请确保将 mainpage.css 文件与HTML文件放在同一目录以保持样式。', 'success');
}

// 预览主页
function previewHomepage(e) {
    if (e) {
        e.preventDefault();
    }

    console.log('预览功能被调用');

    // 先更新当前页面显示，确保与表单内容一致
    updateConfigFromForm();
    renderContent();
    applyTheme();

    // 生成静态HTML内容
    const htmlContent = generateStaticHTML();

    console.log('生成的HTML内容长度:', htmlContent.length);

    // 创建预览窗口
    const windowFeatures = 'width=1200,height=800,scrollbars=yes,resizable=yes,location=no,menubar=no,toolbar=no,status=no';

    // 尝试打开预览窗口
    let previewWindow;
    try {
        previewWindow = window.open('about:blank', 'homepagePreview', windowFeatures);
    } catch (err) {
        console.error('打开预览窗口时异常:', err);
        previewWindow = null;
    }

    if (!previewWindow) {
        // 尝试替代方法：在当前页面创建预览覆盖层
        console.log('弹出窗口可能被阻止，尝试替代预览方法');
        showInlinePreview(htmlContent);
        return;
    }

    // 尝试聚焦窗口
    try {
        previewWindow.focus();
    } catch (err) {
        console.warn('无法聚焦预览窗口:', err);
    }

    try {
        previewWindow.document.open();
        previewWindow.document.write(htmlContent);
        previewWindow.document.close();

        console.log('预览窗口成功打开');
        showNotification('预览窗口已打开！', 'success');
    } catch (error) {
        console.error('打开预览窗口时出错:', error);
        showNotification('预览窗口打开失败: ' + error.message, 'error');

        // 尝试关闭可能部分打开的窗口
        try {
            previewWindow.close();
        } catch (closeErr) {
            // 忽略关闭错误
        }

        // 尝试替代方法
        showInlinePreview(htmlContent);
    }
}

// 内联预览替代方案
function showInlinePreview(htmlContent) {
    // 创建预览覆盖层
    const overlay = document.createElement('div');
    overlay.className = 'preview-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        z-index: 2000;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px;
    `;

    // 创建预览容器
    const previewContainer = document.createElement('div');
    previewContainer.className = 'preview-container';
    previewContainer.style.cssText = `
        background: white;
        border-radius: 12px;
        width: 100%;
        max-width: 1200px;
        height: 100%;
        max-height: 800px;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    `;

    // 创建预览头部
    const previewHeader = document.createElement('div');
    previewHeader.style.cssText = `
        padding: 16px 24px;
        background: var(--primary-color, #4a6fa5);
        color: white;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 600;
        font-size: 18px;
    `;
    previewHeader.innerHTML = `
        <span><i class="fas fa-eye"></i> 主页预览</span>
        <button id="close-preview" style="background: none; border: none; color: white; font-size: 24px; cursor: pointer; padding: 0 8px; line-height: 1;">&times;</button>
    `;

    // 创建预览iframe
    const previewIframe = document.createElement('iframe');
    previewIframe.style.cssText = `
        flex: 1;
        width: 100%;
        border: none;
        background: white;
    `;
    previewIframe.sandbox = 'allow-same-origin allow-scripts allow-popups allow-forms';

    // 组装预览
    previewContainer.appendChild(previewHeader);
    previewContainer.appendChild(previewIframe);
    overlay.appendChild(previewContainer);
    document.body.appendChild(overlay);

    // 关闭按钮事件
    const closeBtn = document.getElementById('close-preview');
    closeBtn.addEventListener('click', () => {
        document.body.removeChild(overlay);
    });

    // 点击外部关闭
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            document.body.removeChild(overlay);
        }
    });

    // 键盘关闭
    const closeHandler = (e) => {
        if (e.key === 'Escape') {
            document.body.removeChild(overlay);
            document.removeEventListener('keydown', closeHandler);
        }
    };
    document.addEventListener('keydown', closeHandler);

    // 写入内容到iframe
    previewIframe.onload = function() {
        try {
            const iframeDoc = previewIframe.contentDocument || previewIframe.contentWindow.document;
            iframeDoc.open();
            iframeDoc.write(htmlContent);
            iframeDoc.close();
            showNotification('预览已在内嵌窗口中显示', 'success');
        } catch (err) {
            console.error('在内嵌预览中写入内容失败:', err);
            showNotification('预览加载失败: ' + err.message, 'error');
        }
    };

    // 加载iframe
    previewIframe.src = 'about:blank';
}

// 生成静态HTML内容
function generateStaticHTML() {
    // 先更新配置以确保内容最新
    updateConfigFromForm();

    // 获取CSS文件的绝对URL
    let cssUrl = 'mainpage.css';
    try {
        // 尝试构建绝对URL
        cssUrl = new URL('mainpage.css', window.location.href).href;
    } catch (e) {
        console.warn('无法构建CSS绝对URL:', e);
        // 使用相对路径
    }

    // 创建一个临时的div来构建内容
    const tempDiv = document.createElement('div');

    // 基本HTML结构
    const html = `
<!DOCTYPE html>
<html lang="zh-CN" data-theme="${currentConfig.theme}" style="--primary-color: ${currentConfig.primaryColor}; --font-family: ${currentConfig.fontFamily};">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${currentConfig.name} - 个人主页</title>
    <link rel="stylesheet" href="${cssUrl}">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Noto+Sans+SC:wght@300;400;500;700&display=swap">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/normalize/8.0.1/normalize.min.css">
    <style>
        /* 隐藏编辑相关元素的内联样式 */
        .config-panel,
        #config-toggle,
        #theme-toggle,
        .nav-actions,
        .config-actions,
        #export-static-html,
        #preview-homepage {
            display: none !important;
        }

        /* 确保导航栏没有配置按钮 */
        .nav-actions {
            display: none;
        }

        /* 基本样式保障，防止CSS文件丢失时页面完全混乱 */
        * {
            box-sizing: border-box;
        }

        body {
            font-family: var(--font-family, 'Inter', 'Noto Sans SC', sans-serif);
            margin: 0;
            padding: 0;
            color: var(--text-color, #333);
            background-color: var(--bg-color, #fff);
        }

        .navbar {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: var(--surface-color, #fff);
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            z-index: 1000;
        }

        .main-content {
            margin-top: 64px;
            padding: 20px;
            max-width: 1200px;
            margin-left: auto;
            margin-right: auto;
        }

        .content-section {
            display: none;
            scroll-margin-top: 64px; /* 为固定导航栏留出空间 */
        }

        .content-section.active {
            display: block;
        }

        /* 响应式基础 */
        @media (max-width: 768px) {
            .main-content {
                padding: 15px;
            }
        }
    </style>
</head>
<body>
    <!-- 导航栏 (移除配置按钮) -->
    <nav class="navbar">
        <div class="nav-container">
            <div class="nav-brand">
                <a href="#home" class="brand-logo">
                    <i class="fas fa-user-circle"></i>
                    <span class="brand-text">${currentConfig.name}</span>
                </a>
            </div>
            <ul class="nav-menu" id="nav-menu">
                ${generateNavigationHTML()}
            </ul>
            <!-- 移除导航动作按钮 -->
            <button class="nav-toggle" id="nav-toggle" aria-label="导航菜单">
                <i class="fas fa-bars"></i>
            </button>
        </div>
    </nav>

    <!-- 主要内容区域 -->
    <main class="main-content">
        ${generateSectionsHTML()}
    </main>

    <!-- 页脚 -->
    <footer class="footer">
        <div class="footer-content">
            <div class="footer-info">
                <div class="footer-brand">
                    <i class="fas fa-user-circle"></i>
                    <span id="footer-name">${currentConfig.name}</span>
                </div>
                <p class="footer-copyright">© ${new Date().getFullYear()} ${currentConfig.name}. 保留所有权利.</p>
            </div>
            <div class="footer-links" id="footer-links">
                ${generateFooterLinksHTML()}
            </div>
            <div class="footer-social" id="footer-social">
                ${generateSocialLinksHTML()}
            </div>
        </div>
        <div class="footer-bottom">
            <p>本页面内容可通过配置面板完全自定义 | 使用 <a href="#" class="footer-highlight">个人主页模板</a> 构建</p>
        </div>
    </footer>

    <!-- 脚本 (移除配置功能) -->
    <script>
        // 简化版脚本，仅包含导航和基本交互
        ${generateMinifiedJS()}
    </script>
</body>
</html>`;

    return html;
}

// 生成导航栏HTML
function generateNavigationHTML() {
    let navHTML = '';

    // 主要导航项
    currentConfig.navItems.forEach(item => {
        if (shouldShowSection(item.section)) {
            navHTML += `
                <li class="nav-item">
                    <a href="#${item.section}" class="nav-link" data-section="${item.section}">
                        <i class="fas fa-${item.icon}"></i>
                        <span>${item.name}</span>
                    </a>
                </li>`;
        }
    });

    // 自定义导航项（如果有效）
    const isCustom1Valid = isCustomAreaValid(currentConfig.custom1Content, getDefaultCustomContent(1));
    const isCustom2Valid = isCustomAreaValid(currentConfig.custom2Content, getDefaultCustomContent(2));

    if (isCustom1Valid) {
        navHTML += `
            <li class="nav-item nav-custom-item">
                <a href="#custom1" class="nav-link" data-section="custom1">
                    <i class="fas fa-plus-circle"></i>
                    <span>${currentConfig.customNav1}</span>
                </a>
            </li>`;
    }

    if (isCustom2Valid) {
        navHTML += `
            <li class="nav-item nav-custom-item">
                <a href="#custom2" class="nav-link" data-section="custom2">
                    <i class="fas fa-plus-circle"></i>
                    <span>${currentConfig.customNav2}</span>
                </a>
            </li>`;
    }

    return navHTML;
}

// 生成区域HTML
function generateSectionsHTML() {
    let sectionsHTML = '';

    // 主页区域
    sectionsHTML += `
        <section class="content-section active" id="home-section">
            <div class="hero-section">
                <div class="hero-content">
                    <div class="hero-avatar" id="hero-avatar">
                        ${currentConfig.avatar ? `<img src="${currentConfig.avatar}" alt="${currentConfig.name}">` : '<i class="fas fa-user-circle"></i>'}
                    </div>
                    <h1 class="hero-title" id="hero-title">${currentConfig.name}</h1>
                    <p class="hero-subtitle" id="hero-subtitle">${currentConfig.title}</p>
                    <p class="hero-bio" id="hero-bio">${currentConfig.bio}</p>
                    <div class="hero-actions">
                        <a href="#portfolio" class="btn btn-primary">
                            <i class="fas fa-eye"></i> 查看作品
                        </a>
                        <a href="#contact" class="btn btn-outline">
                            <i class="fas fa-envelope"></i> 联系我
                        </a>
                    </div>
                </div>
                <div class="hero-stats">
                    <div class="stat-item">
                        <div class="stat-number" id="stat-projects">${currentConfig.statProjects}</div>
                        <div class="stat-label">项目作品</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number" id="stat-experience">${currentConfig.statExperience}</div>
                        <div class="stat-label">年经验</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number" id="stat-clients">${currentConfig.statClients}</div>
                        <div class="stat-label">服务客户</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number" id="stat-followers">${currentConfig.statFollowers}</div>
                        <div class="stat-label">关注者</div>
                    </div>
                </div>
            </div>
        </section>`;

    // 其他区域（根据可见性）
    if (currentConfig.showPortfolio) {
        sectionsHTML += generatePortfolioHTML();
    }

    if (currentConfig.showShop) {
        sectionsHTML += generateShopHTML();
    }

    if (currentConfig.showNews) {
        sectionsHTML += generateNewsHTML();
    }

    if (currentConfig.showAbout) {
        sectionsHTML += generateAboutHTML();
    }

    if (currentConfig.showContact) {
        sectionsHTML += generateContactHTML();
    }

    // 自定义区域（如果有效）
    const isCustom1Valid = isCustomAreaValid(currentConfig.custom1Content, getDefaultCustomContent(1));
    const isCustom2Valid = isCustomAreaValid(currentConfig.custom2Content, getDefaultCustomContent(2));

    if (isCustom1Valid) {
        sectionsHTML += `
            <section class="content-section" id="custom1-section">
                <div class="section-header">
                    <h2><i class="fas fa-plus-circle"></i> ${currentConfig.customNav1}</h2>
                    <p class="section-subtitle">根据你的需求自定义此区域</p>
                </div>
                <div class="custom-content" id="custom1-content">
                    ${currentConfig.custom1Content}
                </div>
            </section>`;
    }

    if (isCustom2Valid) {
        sectionsHTML += `
            <section class="content-section" id="custom2-section">
                <div class="section-header">
                    <h2><i class="fas fa-plus-circle"></i> ${currentConfig.customNav2}</h2>
                    <p class="section-subtitle">另一个自定义区域</p>
                </div>
                <div class="custom-content" id="custom2-content">
                    ${currentConfig.custom2Content}
                </div>
            </section>`;
    }

    return sectionsHTML;
}

// 检查区域是否应该显示
function shouldShowSection(sectionId) {
    switch(sectionId) {
        case 'portfolio': return currentConfig.showPortfolio;
        case 'shop': return currentConfig.showShop;
        case 'news': return currentConfig.showNews;
        case 'about': return currentConfig.showAbout;
        case 'contact': return currentConfig.showContact;
        default: return true;
    }
}

// 生成作品集HTML
function generatePortfolioHTML() {
    let portfolioHTML = `
        <section class="content-section" id="portfolio-section">
            <div class="section-header">
                <h2><i class="fas fa-briefcase"></i> 作品集</h2>
                <p class="section-subtitle">展示我的项目与作品</p>
            </div>
            <div class="portfolio-grid" id="portfolio-grid">`;

    currentConfig.portfolioItems.forEach(item => {
        portfolioHTML += `
                <div class="portfolio-item">
                    <div class="portfolio-image">
                        <i class="fas fa-${item.icon}"></i>
                    </div>
                    <div class="portfolio-content">
                        <h3>${item.title}</h3>
                        <p>${item.description}</p>
                        <div class="portfolio-tags">
                            ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    </div>
                </div>`;
    });

    portfolioHTML += `
            </div>
        </section>`;

    return portfolioHTML;
}

// 生成商品橱窗HTML
function generateShopHTML() {
    let shopHTML = `
        <section class="content-section" id="shop-section">
            <div class="section-header">
                <h2><i class="fas fa-store"></i> 商品橱窗</h2>
                <p class="section-subtitle">我提供的产品与服务</p>
            </div>
            <div class="shop-grid" id="shop-grid">`;

    currentConfig.shopItems.forEach(item => {
        shopHTML += `
                <div class="shop-item">
                    <div class="shop-item-header">
                        <h3>${item.title}</h3>
                        <div class="shop-price">${item.price}</div>
                    </div>
                    <div class="shop-item-content">
                        <p>${item.description}</p>
                        <ul class="shop-features">
                            ${item.features.map(feature => `<li><i class="fas fa-check"></i> ${feature}</li>`).join('')}
                        </ul>
                    </div>
                    <button class="btn btn-primary shop-btn">咨询详情</button>
                </div>`;
    });

    shopHTML += `
            </div>
        </section>`;

    return shopHTML;
}

// 生成最新动态HTML
function generateNewsHTML() {
    let newsHTML = `
        <section class="content-section" id="news-section">
            <div class="section-header">
                <h2><i class="fas fa-newspaper"></i> 最新动态</h2>
                <p class="section-subtitle">近期活动与更新</p>
            </div>
            <div class="news-timeline" id="news-timeline">`;

    currentConfig.newsItems.forEach(item => {
        newsHTML += `
                <div class="timeline-item">
                    <div class="timeline-date">${item.date}</div>
                    <div class="timeline-content">
                        <h3>${item.title}</h3>
                        <p>${item.description}</p>
                        <div class="timeline-tags">
                            ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    </div>
                </div>`;
    });

    newsHTML += `
            </div>
        </section>`;

    return newsHTML;
}

// 生成关于我HTML
function generateAboutHTML() {
    return `
        <section class="content-section" id="about-section">
            <div class="section-header">
                <h2><i class="fas fa-info-circle"></i> 关于我</h2>
                <p class="section-subtitle">了解更多关于我的信息</p>
            </div>
            <div class="about-content">
                <div class="about-text" id="about-text">
                    ${currentConfig.aboutText.split('\n').map(para => `<p>${para}</p>`).join('')}
                </div>
                <div class="about-skills">
                    <h3><i class="fas fa-tools"></i> 技能专长</h3>
                    <div class="skills-grid" id="skills-grid">
                        ${currentConfig.skills.map(skill => `
                            <div class="skill-item">
                                <div class="skill-name">${skill.name}</div>
                                <div class="skill-bar">
                                    <div class="skill-level" style="width: ${skill.level}%"></div>
                                </div>
                                <div class="skill-percent">${skill.level}%</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </section>`;
}

// 生成联系方式HTML
function generateContactHTML() {
    const contactItems = [
        { icon: 'envelope', title: '邮箱', content: currentConfig.email },
        { icon: 'github', title: 'GitHub', content: currentConfig.github },
        { icon: 'weibo', title: '微博', content: currentConfig.weibo },
        { icon: 'globe', title: '个人网站', content: currentConfig.website }
    ];

    let contactItemsHTML = '';
    contactItems.forEach(item => {
        if (item.content && !item.content.includes('undefined') && !item.content.includes('example.com')) {
            contactItemsHTML += `
                    <div class="contact-item">
                        <div class="contact-icon">
                            <i class="${item.icon === 'github' || item.icon === 'weibo' ? 'fab' : 'fas'} fa-${item.icon}"></i>
                        </div>
                        <div class="contact-details">
                            <h3>${item.title}</h3>
                            <p>${item.content}</p>
                        </div>
                    </div>`;
        }
    });

    return `
        <section class="content-section" id="contact-section">
            <div class="section-header">
                <h2><i class="fas fa-envelope"></i> 联系方式</h2>
                <p class="section-subtitle">欢迎与我取得联系</p>
            </div>
            <div class="contact-content">
                <div class="contact-info" id="contact-info">
                    ${contactItemsHTML}
                </div>
                <div class="contact-form">
                    <h3><i class="fas fa-paper-plane"></i> 发送消息</h3>
                    <form id="message-form">
                        <div class="form-group">
                            <label for="message-name">姓名</label>
                            <input type="text" id="message-name" required>
                        </div>
                        <div class="form-group">
                            <label for="message-email">邮箱</label>
                            <input type="email" id="message-email" required>
                        </div>
                        <div class="form-group">
                            <label for="message-subject">主题</label>
                            <input type="text" id="message-subject" required>
                        </div>
                        <div class="form-group">
                            <label for="message-content">内容</label>
                            <textarea id="message-content" rows="4" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-paper-plane"></i> 发送消息
                        </button>
                    </form>
                </div>
            </div>
        </section>`;
}

// 生成页脚链接HTML
function generateFooterLinksHTML() {
    let linksHTML = '';

    // 主要导航项
    currentConfig.navItems.forEach(item => {
        if (shouldShowSection(item.section)) {
            linksHTML += `<a href="#${item.section}" class="footer-link">${item.name}</a>`;
        }
    });

    // 自定义项（如果有效）
    const isCustom1Valid = isCustomAreaValid(currentConfig.custom1Content, getDefaultCustomContent(1));
    const isCustom2Valid = isCustomAreaValid(currentConfig.custom2Content, getDefaultCustomContent(2));

    if (isCustom1Valid) {
        linksHTML += `<a href="#custom1" class="footer-link">${currentConfig.customNav1}</a>`;
    }

    if (isCustom2Valid) {
        linksHTML += `<a href="#custom2" class="footer-link">${currentConfig.customNav2}</a>`;
    }

    return linksHTML;
}

// 生成社交媒体链接HTML
function generateSocialLinksHTML() {
    let socialHTML = '';
    const socialLinks = [
        { platform: 'github', url: `https://${currentConfig.github}`, icon: 'github' },
        { platform: 'weibo', url: `https://weibo.com/${currentConfig.weibo.replace('@', '')}`, icon: 'weibo' },
        { platform: 'email', url: `mailto:${currentConfig.email}`, icon: 'envelope' },
        { platform: 'website', url: currentConfig.website, icon: 'globe' }
    ];

    socialLinks.forEach(link => {
        if (link.url && !link.url.includes('undefined') && !link.url.includes('example.com')) {
            socialHTML += `
                <a href="${link.url}" class="social-link" title="${link.platform}" target="_blank" rel="noopener noreferrer">
                    <i class="fab fa-${link.icon}"></i>
                </a>`;
        }
    });

    return socialHTML;
}

// 生成简化版JS
function generateMinifiedJS() {
    return `
        // 简化版脚本 - 仅包含导航和基本交互
        document.addEventListener('DOMContentLoaded', function() {
            // 导航切换
            const navToggle = document.getElementById('nav-toggle');
            const navMenu = document.getElementById('nav-menu');

            if (navToggle && navMenu) {
                navToggle.addEventListener('click', () => {
                    navMenu.classList.toggle('active');
                });
            }

            // 导航链接点击
            document.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    const sectionId = this.dataset.section;
                    showSection(sectionId);
                    // 更新URL哈希
                    window.location.hash = sectionId;
                });
            });

            // 页脚链接点击
            document.querySelectorAll('.footer-link').forEach(link => {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    const sectionId = this.getAttribute('href').substring(1);
                    showSection(sectionId);
                    // 更新URL哈希
                    window.location.hash = sectionId;
                });
            });

            // 主页按钮点击（hero区域的按钮）
            document.querySelectorAll('.hero-actions .btn').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    const href = this.getAttribute('href');
                    if (href && href.startsWith('#')) {
                        e.preventDefault();
                        const sectionId = href.substring(1);
                        showSection(sectionId);
                        window.location.hash = sectionId;
                    }
                });
            });

            // 显示指定区域
            function showSection(sectionId) {
                // 隐藏所有区域
                document.querySelectorAll('.content-section').forEach(section => {
                    section.classList.remove('active');
                });

                // 显示目标区域
                const targetSection = document.getElementById(sectionId + '-section');
                if (targetSection) {
                    targetSection.style.display = 'block';
                    targetSection.classList.add('active');

                    // 滚动到目标区域（平滑滚动）
                    setTimeout(() => {
                        try {
                            targetSection.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start'
                            });
                        } catch (error) {
                            // 如果平滑滚动不支持，使用普通滚动
                            targetSection.scrollIntoView();
                        }
                    }, 100); // 小延迟确保CSS transition完成
                }

                // 更新导航链接状态
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                });

                const activeLink = document.querySelector('.nav-link[data-section="' + sectionId + '"]');
                if (activeLink) {
                    activeLink.classList.add('active');
                }

                // 移动端：关闭导航菜单
                if (window.innerWidth <= 992) {
                    navMenu.classList.remove('active');
                }
            }

            // 消息表单提交
            const messageForm = document.getElementById('message-form');
            if (messageForm) {
                messageForm.addEventListener('submit', function(e) {
                    e.preventDefault();
                    alert('消息发送功能在静态版本中不可用。请通过联系方式直接联系。');
                    this.reset();
                });
            }

            // 商品按钮点击
            document.querySelectorAll('.shop-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    alert('咨询功能在静态版本中不可用。请通过联系方式直接联系。');
                });
            });

            // 窗口调整大小时关闭移动端导航菜单
            window.addEventListener('resize', function() {
                if (window.innerWidth > 992) {
                    navMenu.classList.remove('active');
                }
            });

            // 哈希变化处理
            function handleHashChange() {
                const hash = window.location.hash.substring(1);
                if (hash) {
                    showSection(hash);
                } else {
                    // 默认显示主页
                    showSection('home');
                }
            }

            // 监听哈希变化
            window.addEventListener('hashchange', handleHashChange);

            // 初始哈希处理
            handleHashChange();
        });`;
}

// 导入配置
function importConfig() {
    elements.configImportFile.click();
}

// 处理导入文件
function handleImportFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedConfig = JSON.parse(e.target.result);
            currentConfig = { ...defaultConfig, ...importedConfig };
            saveConfig();
            updateFormFromConfig();
            renderContent();
            applyTheme();
            showNotification('配置已导入并应用！', 'success');
        } catch (error) {
            showNotification('导入失败：文件格式不正确', 'error');
        }
    };
    reader.readAsText(file);

    // 重置文件输入，以便可以再次选择同一个文件
    event.target.value = '';
}

// 更新表单以反映当前配置
function updateFormFromConfig() {
    // 个人信息
    elements.configName.value = currentConfig.name;
    elements.configTitle.value = currentConfig.title;
    elements.configBio.value = currentConfig.bio;
    elements.configAvatar.value = currentConfig.avatar;

    // 导航栏
    elements.configNavItems.value = JSON.stringify(currentConfig.navItems, null, 2);
    elements.configCustom1Name.value = currentConfig.customNav1;
    elements.configCustom2Name.value = currentConfig.customNav2;

    // 主题与样式
    elements.configTheme.value = currentConfig.theme;
    elements.configPrimaryColor.value = currentConfig.primaryColor;
    elements.configFontFamily.value = currentConfig.fontFamily;

    // 内容模块可见性
    elements.configShowPortfolio.checked = currentConfig.showPortfolio;
    elements.configShowShop.checked = currentConfig.showShop;
    elements.configShowNews.checked = currentConfig.showNews;
    elements.configShowAbout.checked = currentConfig.showAbout;
    elements.configShowContact.checked = currentConfig.showContact;

    // 社交媒体
    elements.configWeibo.value = currentConfig.weibo;
    elements.configGithub.value = currentConfig.github;
    elements.configEmail.value = currentConfig.email;
    elements.configWebsite.value = currentConfig.website;
}

// 从表单更新配置
function updateConfigFromForm() {
    // 个人信息
    currentConfig.name = elements.configName.value || defaultConfig.name;
    currentConfig.title = elements.configTitle.value || defaultConfig.title;
    currentConfig.bio = elements.configBio.value || defaultConfig.bio;
    currentConfig.avatar = elements.configAvatar.value;

    // 导航栏
    try {
        const navItems = JSON.parse(elements.configNavItems.value);
        if (Array.isArray(navItems)) {
            currentConfig.navItems = navItems;
        }
    } catch (e) {
        // 保持原有配置
    }
    currentConfig.customNav1 = elements.configCustom1Name.value || '自定义1';
    currentConfig.customNav2 = elements.configCustom2Name.value || '自定义2';

    // 主题与样式
    currentConfig.theme = elements.configTheme.value;
    currentConfig.primaryColor = elements.configPrimaryColor.value;
    currentConfig.fontFamily = elements.configFontFamily.value;

    // 内容模块可见性
    currentConfig.showPortfolio = elements.configShowPortfolio.checked;
    currentConfig.showShop = elements.configShowShop.checked;
    currentConfig.showNews = elements.configShowNews.checked;
    currentConfig.showAbout = elements.configShowAbout.checked;
    currentConfig.showContact = elements.configShowContact.checked;

    // 社交媒体
    currentConfig.weibo = elements.configWeibo.value;
    currentConfig.github = elements.configGithub.value;
    currentConfig.email = elements.configEmail.value;
    currentConfig.website = elements.configWebsite.value;
}

// 渲染内容
function renderContent() {
    // 个人信息
    elements.heroTitle.textContent = currentConfig.name;
    elements.heroSubtitle.textContent = currentConfig.title;
    elements.heroBio.textContent = currentConfig.bio;
    elements.footerName.textContent = currentConfig.name;

    // 头像
    updateAvatar();

    // 统计数字
    elements.statProjects.textContent = currentConfig.statProjects;
    elements.statExperience.textContent = currentConfig.statExperience;
    elements.statClients.textContent = currentConfig.statClients;
    elements.statFollowers.textContent = currentConfig.statFollowers;

    // 导航栏
    renderNavigation();

    // 作品集
    renderPortfolio();

    // 商品橱窗
    renderShop();

    // 最新动态
    renderNews();

    // 关于我
    renderAbout();

    // 技能
    renderSkills();

    // 联系方式
    renderContact();

    // 自定义区域
    renderCustomAreas();

    // 页脚链接
    renderFooterLinks();

    // 社交媒体
    renderSocialLinks();

    // 更新模块可见性
    updateSectionVisibility();
}

// 更新头像
function updateAvatar() {
    if (currentConfig.avatar) {
        elements.heroAvatar.innerHTML = `<img src="${currentConfig.avatar}" alt="${currentConfig.name}">`;
    } else {
        elements.heroAvatar.innerHTML = '<i class="fas fa-user-circle"></i>';
    }
}

// 渲染导航栏
function renderNavigation() {
    const navMenu = elements.navMenu;
    const customItems = navMenu.querySelectorAll('.nav-custom-item');

    // 移除所有导航项（保留自定义项的容器）
    const existingItems = navMenu.querySelectorAll('.nav-item:not(.nav-custom-item)');
    existingItems.forEach(item => item.remove());

    // 添加导航项
    currentConfig.navItems.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'nav-item';

        const a = document.createElement('a');
        a.href = `#${item.section}`;
        a.className = 'nav-link';
        a.dataset.section = item.section;

        if (item.section === 'home') {
            a.classList.add('active');
        }

        a.innerHTML = `
            <i class="fas fa-${item.icon}"></i>
            <span>${item.name}</span>
        `;

        a.addEventListener('click', (e) => {
            e.preventDefault();
            showSection(item.section);
        });

        li.appendChild(a);

        // 在自定义项之前插入
        if (customItems.length > 0) {
            navMenu.insertBefore(li, customItems[0]);
        } else {
            navMenu.appendChild(li);
        }
    });

    // 更新自定义项名称
    const customLinks = document.querySelectorAll('.nav-custom-item .nav-link');
    if (customLinks[0]) {
        customLinks[0].querySelector('span').textContent = currentConfig.customNav1;
        customLinks[0].href = `#custom1`;
        customLinks[0].dataset.section = 'custom1';
        customLinks[0].addEventListener('click', (e) => {
            e.preventDefault();
            showSection('custom1');
        });
    }
    if (customLinks[1]) {
        customLinks[1].querySelector('span').textContent = currentConfig.customNav2;
        customLinks[1].href = `#custom2`;
        customLinks[1].dataset.section = 'custom2';
        customLinks[1].addEventListener('click', (e) => {
            e.preventDefault();
            showSection('custom2');
        });
    }

    // 更新导航链接事件
    updateNavLinks();
}

// 渲染作品集
function renderPortfolio() {
    const grid = elements.portfolioGrid;
    grid.innerHTML = '';

    currentConfig.portfolioItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'portfolio-item';

        itemElement.innerHTML = `
            <div class="portfolio-image">
                <i class="fas fa-${item.icon}"></i>
            </div>
            <div class="portfolio-content">
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <div class="portfolio-tags">
                    ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            </div>
        `;

        grid.appendChild(itemElement);
    });
}

// 渲染商品橱窗
function renderShop() {
    const grid = elements.shopGrid;
    grid.innerHTML = '';

    currentConfig.shopItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'shop-item';

        itemElement.innerHTML = `
            <div class="shop-item-header">
                <h3>${item.title}</h3>
                <div class="shop-price">${item.price}</div>
            </div>
            <div class="shop-item-content">
                <p>${item.description}</p>
                <ul class="shop-features">
                    ${item.features.map(feature => `<li><i class="fas fa-check"></i> ${feature}</li>`).join('')}
                </ul>
            </div>
            <button class="btn btn-primary shop-btn">咨询详情</button>
        `;

        grid.appendChild(itemElement);
    });
}

// 渲染最新动态
function renderNews() {
    const timeline = elements.newsTimeline;
    timeline.innerHTML = '';

    currentConfig.newsItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'timeline-item';

        itemElement.innerHTML = `
            <div class="timeline-date">${item.date}</div>
            <div class="timeline-content">
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <div class="timeline-tags">
                    ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            </div>
        `;

        timeline.appendChild(itemElement);
    });
}

// 渲染关于我
function renderAbout() {
    elements.aboutText.innerHTML = currentConfig.aboutText.split('\n').map(para => `<p>${para}</p>`).join('');
}

// 渲染技能
function renderSkills() {
    const grid = elements.skillsGrid;
    grid.innerHTML = '';

    currentConfig.skills.forEach(skill => {
        const itemElement = document.createElement('div');
        itemElement.className = 'skill-item';

        itemElement.innerHTML = `
            <div class="skill-name">${skill.name}</div>
            <div class="skill-bar">
                <div class="skill-level" style="width: ${skill.level}%"></div>
            </div>
            <div class="skill-percent">${skill.level}%</div>
        `;

        grid.appendChild(itemElement);
    });
}

// 渲染联系方式
function renderContact() {
    const contactInfo = elements.contactInfo;
    contactInfo.innerHTML = '';

    const contactItems = [
        { icon: 'envelope', title: '邮箱', content: currentConfig.email },
        { icon: 'github', title: 'GitHub', content: currentConfig.github },
        { icon: 'weibo', title: '微博', content: currentConfig.weibo },
        { icon: 'globe', title: '个人网站', content: currentConfig.website }
    ];

    contactItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'contact-item';

        itemElement.innerHTML = `
            <div class="contact-icon">
                <i class="${item.icon.startsWith('fab') ? 'fab' : 'fas'} fa-${item.icon.replace('fab ', '').replace('fas ', '')}"></i>
            </div>
            <div class="contact-details">
                <h3>${item.title}</h3>
                <p>${item.content}</p>
            </div>
        `;

        contactInfo.appendChild(itemElement);
    });
}

// 渲染自定义区域
function renderCustomAreas() {
    // 检查自定义内容是否有效（非空且不等于默认值）
    const isCustom1Valid = isCustomAreaValid(currentConfig.custom1Content, getDefaultCustomContent(1));
    const isCustom2Valid = isCustomAreaValid(currentConfig.custom2Content, getDefaultCustomContent(2));

    // 更新自定义区域内容和可见性
    const custom1Section = document.getElementById('custom1-section');
    const custom2Section = document.getElementById('custom2-section');

    if (custom1Section) {
        if (isCustom1Valid) {
            custom1Section.style.display = 'block';
            elements.custom1Content.innerHTML = currentConfig.custom1Content;
        } else {
            custom1Section.style.display = 'none';
        }
    }

    if (custom2Section) {
        if (isCustom2Valid) {
            custom2Section.style.display = 'block';
            elements.custom2Content.innerHTML = currentConfig.custom2Content;
        } else {
            custom2Section.style.display = 'none';
        }
    }

    // 更新自定义导航项可见性
    const custom1Nav = document.querySelector('.nav-custom-item:nth-child(1)');
    const custom2Nav = document.querySelector('.nav-custom-item:nth-child(2)');

    if (custom1Nav) {
        custom1Nav.style.display = isCustom1Valid ? 'flex' : 'none';
    }
    if (custom2Nav) {
        custom2Nav.style.display = isCustom2Valid ? 'flex' : 'none';
    }

    // 更新页脚链接可见性（在renderFooterLinks中处理）
}

// 渲染页脚链接
function renderFooterLinks() {
    const footerLinks = elements.footerLinks;
    footerLinks.innerHTML = '';

    // 添加主要导航项
    currentConfig.navItems.forEach(item => {
        const link = document.createElement('a');
        link.href = `#${item.section}`;
        link.className = 'footer-link';
        link.textContent = item.name;
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showSection(item.section);
        });
        footerLinks.appendChild(link);
    });

    // 检查自定义内容是否有效
    const isCustom1Valid = isCustomAreaValid(currentConfig.custom1Content, getDefaultCustomContent(1));
    const isCustom2Valid = isCustomAreaValid(currentConfig.custom2Content, getDefaultCustomContent(2));

    // 添加有效的自定义项
    if (isCustom1Valid) {
        const custom1Link = document.createElement('a');
        custom1Link.href = '#custom1';
        custom1Link.className = 'footer-link';
        custom1Link.textContent = currentConfig.customNav1;
        custom1Link.addEventListener('click', (e) => {
            e.preventDefault();
            showSection('custom1');
        });
        footerLinks.appendChild(custom1Link);
    }

    if (isCustom2Valid) {
        const custom2Link = document.createElement('a');
        custom2Link.href = '#custom2';
        custom2Link.className = 'footer-link';
        custom2Link.textContent = currentConfig.customNav2;
        custom2Link.addEventListener('click', (e) => {
            e.preventDefault();
            showSection('custom2');
        });
        footerLinks.appendChild(custom2Link);
    }
}

// 渲染社交媒体链接
function renderSocialLinks() {
    const footerSocial = elements.footerSocial;
    footerSocial.innerHTML = '';

    const socialLinks = [
        { platform: 'github', url: `https://${currentConfig.github}`, icon: 'github' },
        { platform: 'weibo', url: `https://weibo.com/${currentConfig.weibo.replace('@', '')}`, icon: 'weibo' },
        { platform: 'email', url: `mailto:${currentConfig.email}`, icon: 'envelope' },
        { platform: 'website', url: currentConfig.website, icon: 'globe' }
    ];

    socialLinks.forEach(link => {
        if (link.url && !link.url.includes('undefined') && !link.url.includes('example.com')) {
            const a = document.createElement('a');
            a.href = link.url;
            a.className = 'social-link';
            a.title = link.platform;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.innerHTML = `<i class="fab fa-${link.icon}"></i>`;
            footerSocial.appendChild(a);
        }
    });
}

// 更新模块可见性
function updateSectionVisibility() {
    const sections = {
        'portfolio-section': currentConfig.showPortfolio,
        'shop-section': currentConfig.showShop,
        'news-section': currentConfig.showNews,
        'about-section': currentConfig.showAbout,
        'contact-section': currentConfig.showContact
    };

    // 检查当前活动区域是否将被隐藏
    let activeSectionHidden = false;
    const activeSection = document.querySelector('.content-section.active');
    if (activeSection) {
        const sectionId = activeSection.id;
        if (sections[sectionId] === false) {
            activeSectionHidden = true;
        }
    }

    Object.entries(sections).forEach(([sectionId, isVisible]) => {
        const section = document.getElementById(sectionId);
        if (section) {
            if (isVisible) {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
                section.classList.remove('active');
            }

            // 更新导航链接状态
            const navLink = document.querySelector(`.nav-link[data-section="${sectionId.replace('-section', '')}"]`);
            if (navLink) {
                navLink.style.display = isVisible ? 'flex' : 'none';
                if (!isVisible) {
                    navLink.classList.remove('active');
                }
            }

            // 更新页脚链接状态
            const footerLink = document.querySelector(`.footer-link[href="#${sectionId.replace('-section', '')}"]`);
            if (footerLink) {
                footerLink.style.display = isVisible ? 'inline-block' : 'none';
            }
        }
    });

    // 如果当前活动区域被隐藏，切换到首页
    if (activeSectionHidden) {
        showSection('home');
    }
}

// 显示指定区域
function showSection(sectionId) {
    // 隐藏所有区域
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    // 显示目标区域
    const targetSection = document.getElementById(`${sectionId}-section`);
    if (targetSection) {
        // 移除可能阻止显示的内联样式
        targetSection.style.display = 'block';
        targetSection.classList.add('active');

        // 滚动到目标区域（平滑滚动）
        setTimeout(() => {
            try {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            } catch (error) {
                // 如果平滑滚动不支持，使用普通滚动
                console.warn('Smooth scrolling not supported:', error);
                targetSection.scrollIntoView();
            }
        }, 100); // 小延迟确保CSS transition完成
    }

    // 更新导航链接状态
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    const activeLink = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }

    // 更新 URL hash
    history.pushState(null, null, `#${sectionId}`);

    // 移动端：关闭导航菜单
    if (window.innerWidth <= 992) {
        elements.navMenu.classList.remove('active');
    }
}

// 应用主题
function applyTheme() {
    document.documentElement.setAttribute('data-theme', currentConfig.theme);

    // 应用主色调
    document.documentElement.style.setProperty('--primary-color', currentConfig.primaryColor);

    // 应用字体
    document.documentElement.style.setProperty('--font-family', currentConfig.fontFamily);

    // 更新主题切换按钮图标
    const themeIcon = elements.themeToggle.querySelector('i');
    if (currentConfig.theme === 'dark') {
        themeIcon.className = 'fas fa-sun';
        elements.themeToggle.querySelector('.btn-text').textContent = '浅色';
    } else {
        themeIcon.className = 'fas fa-moon';
        elements.themeToggle.querySelector('.btn-text').textContent = '主题';
    }
}

// 切换主题
function toggleTheme() {
    const themes = ['light', 'dark', 'game', 'nature', 'ocean'];
    const currentIndex = themes.indexOf(currentConfig.theme);
    const nextIndex = (currentIndex + 1) % themes.length;

    currentConfig.theme = themes[nextIndex];
    saveConfig();
    applyTheme();
}

// 更新导航链接事件
function updateNavLinks() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            showSection(section);
        });
    });
}

// 显示通知
function showNotification(message, type = 'info') {
    // 移除现有通知
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // 创建新通知
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(notification);

    // 自动移除
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// 设置事件监听器
function setupEventListeners() {
    // 导航切换
    elements.navToggle.addEventListener('click', () => {
        elements.navMenu.classList.toggle('active');
    });

    // 配置面板切换
    elements.configToggle.addEventListener('click', () => {
        elements.configPanel.classList.toggle('open');
    });

    elements.configClose.addEventListener('click', () => {
        elements.configPanel.classList.remove('open');
    });

    // 主题切换
    elements.themeToggle.addEventListener('click', toggleTheme);

    // 配置表单保存
    elements.configSave.addEventListener('click', () => {
        updateConfigFromForm();
        saveConfig();
        renderContent();
        applyTheme();
    });

    // 实时预览更新（关键字段）
    if (elements.configName && elements.heroTitle) {
        elements.configName.addEventListener('input', () => {
            elements.heroTitle.textContent = elements.configName.value || defaultConfig.name;
            if (elements.footerName) {
                elements.footerName.textContent = elements.configName.value || defaultConfig.name;
            }
            // 更新配置
            currentConfig.name = elements.configName.value || defaultConfig.name;
        });
    }

    if (elements.configTitle && elements.heroSubtitle) {
        elements.configTitle.addEventListener('input', () => {
            elements.heroSubtitle.textContent = elements.configTitle.value || defaultConfig.title;
            // 更新配置
            currentConfig.title = elements.configTitle.value || defaultConfig.title;
        });
    }

    if (elements.configBio && elements.heroBio) {
        elements.configBio.addEventListener('input', () => {
            elements.heroBio.textContent = elements.configBio.value || defaultConfig.bio;
            // 更新配置
            currentConfig.bio = elements.configBio.value || defaultConfig.bio;
        });
    }

    // 自定义导航项名称实时更新
    if (elements.configCustom1Name) {
        elements.configCustom1Name.addEventListener('input', () => {
            const custom1Nav = document.querySelector('.nav-custom-item:nth-child(1) .nav-link span');
            if (custom1Nav) {
                custom1Nav.textContent = elements.configCustom1Name.value || '自定义1';
            }
            // 更新配置
            currentConfig.customNav1 = elements.configCustom1Name.value || '自定义1';
        });
    }

    if (elements.configCustom2Name) {
        elements.configCustom2Name.addEventListener('input', () => {
            const custom2Nav = document.querySelector('.nav-custom-item:nth-child(2) .nav-link span');
            if (custom2Nav) {
                custom2Nav.textContent = elements.configCustom2Name.value || '自定义2';
            }
            // 更新配置
            currentConfig.customNav2 = elements.configCustom2Name.value || '自定义2';
        });
    }

    // 主题实时切换
    if (elements.configTheme) {
        elements.configTheme.addEventListener('change', () => {
            currentConfig.theme = elements.configTheme.value;
            applyTheme();
        });
    }

    // 主色调实时预览
    if (elements.configPrimaryColor) {
        elements.configPrimaryColor.addEventListener('input', () => {
            const color = elements.configPrimaryColor.value;
            document.documentElement.style.setProperty('--primary-color', color);
            // 更新配置
            currentConfig.primaryColor = color;
        });
        elements.configPrimaryColor.addEventListener('change', () => {
            const color = elements.configPrimaryColor.value;
            document.documentElement.style.setProperty('--primary-color', color);
            // 更新配置
            currentConfig.primaryColor = color;
        });
    }

    // 字体实时预览
    if (elements.configFontFamily) {
        elements.configFontFamily.addEventListener('change', () => {
            const fontFamily = elements.configFontFamily.value;
            document.documentElement.style.setProperty('--font-family', fontFamily);
            // 更新配置
            currentConfig.fontFamily = fontFamily;
        });
    }

    // 社交媒体字段实时更新
    const updateSocialConfig = () => {
        currentConfig.weibo = elements.configWeibo.value;
        currentConfig.github = elements.configGithub.value;
        currentConfig.email = elements.configEmail.value;
        currentConfig.website = elements.configWebsite.value;
        // 重新渲染联系信息和社交媒体链接
        renderContact();
        renderSocialLinks();
    };

    // 为社交媒体字段添加输入监听器（防抖）
    let socialUpdateTimeout;
    const socialFields = ['configWeibo', 'configGithub', 'configEmail', 'configWebsite'];
    socialFields.forEach(fieldName => {
        const field = elements[fieldName];
        if (field) {
            field.addEventListener('input', () => {
                clearTimeout(socialUpdateTimeout);
                socialUpdateTimeout = setTimeout(updateSocialConfig, 500);
            });
        }
    });

    // 模块可见性实时更新
    const updateVisibilityConfig = () => {
        currentConfig.showPortfolio = elements.configShowPortfolio.checked;
        currentConfig.showShop = elements.configShowShop.checked;
        currentConfig.showNews = elements.configShowNews.checked;
        currentConfig.showAbout = elements.configShowAbout.checked;
        currentConfig.showContact = elements.configShowContact.checked;
        // 更新模块可见性
        updateSectionVisibility();
    };

    const visibilityCheckboxes = ['configShowPortfolio', 'configShowShop', 'configShowNews', 'configShowAbout', 'configShowContact'];
    visibilityCheckboxes.forEach(checkboxName => {
        const checkbox = elements[checkboxName];
        if (checkbox) {
            checkbox.addEventListener('change', updateVisibilityConfig);
        }
    });

    // 配置重置
    elements.configReset.addEventListener('click', resetConfig);

    // 配置导出
    elements.configExport.addEventListener('click', exportConfig);

    // 配置导入
    elements.configImport.addEventListener('click', importConfig);
    elements.configImportFile.addEventListener('change', handleImportFile);

    // 导出静态HTML
    if (elements.exportStaticHtml) {
        elements.exportStaticHtml.addEventListener('click', exportStaticHTML);
    } else {
        console.error('导出静态HTML按钮未找到');
    }

    // 预览主页
    if (elements.previewHomepage) {
        elements.previewHomepage.addEventListener('click', previewHomepage);
    } else {
        console.error('预览主页按钮未找到');
    }

    // 消息表单提交
    if (elements.messageForm) {
        elements.messageForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('message-name').value;
            const email = document.getElementById('message-email').value;
            const subject = document.getElementById('message-subject').value;
            const content = document.getElementById('message-content').value;

            // 这里可以添加发送消息的逻辑
            console.log('消息发送:', { name, email, subject, content });

            // 显示成功消息
            showNotification('消息已发送！我会尽快回复你。', 'success');

            // 重置表单
            elements.messageForm.reset();
        });
    }

    // 点击外部关闭配置面板
    document.addEventListener('click', (e) => {
        if (!elements.configPanel.contains(e.target) &&
            !elements.configToggle.contains(e.target) &&
            !e.target.closest('.config-panel')) {
            elements.configPanel.classList.remove('open');
        }
    });

    // 窗口调整大小时关闭移动端导航菜单
    window.addEventListener('resize', () => {
        if (window.innerWidth > 992) {
            elements.navMenu.classList.remove('active');
        }
    });

    // 处理哈希变化
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.substring(1);
        if (hash) {
            showSection(hash);
        }
    });

    // 初始哈希处理
    if (window.location.hash) {
        const hash = window.location.hash.substring(1);
        showSection(hash);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initApp);