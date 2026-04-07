/* 简约简历生成器 - 主JavaScript文件 */

// 简历模板配置
const resumeTemplates = {
    'product-manager': {
        name: '产品经理',
        icon: 'fas fa-chart-line',
        color: '#2563eb',
        defaultTitle: '高级产品经理简历',
        skillSuggestions: '产品规划、用户调研、数据分析、Axure、敏捷开发、团队管理、需求分析、竞品分析、产品路线图',
        workExperienceHint: '按时间倒序列出产品相关工作经历，强调产品从0到1的经验、用户增长、团队管理等',
        educationHint: '计算机、商业、设计等相关专业背景',
        campusExperienceHint: '突出学生会、社团领导、产品相关项目实践、创业比赛、实习等经历，强调领导力、团队协作和产品思维'
    },
    'content-operation': {
        name: '内容运营',
        icon: 'fas fa-pen-nib',
        color: '#10b981',
        defaultTitle: '内容运营专家简历',
        skillSuggestions: '内容策划、用户增长、数据分析、SEO优化、社交媒体管理、文案写作、活动策划、KOL合作',
        workExperienceHint: '突出内容创作、用户互动、增长数据、平台运营等经验',
        educationHint: '新闻传播、中文、市场营销等相关专业',
        campusExperienceHint: '强调校园媒体、公众号运营、内容创作、活动策划、新媒体实践、实习等经历，展示内容创作和运营能力'
    },
    'book-editor': {
        name: '图书编辑与策划',
        icon: 'fas fa-book-open',
        color: '#8b5cf6',
        defaultTitle: '图书编辑简历',
        skillSuggestions: '文稿审校、选题策划、出版流程、版权谈判、市场调研、作者维护、装帧设计协调',
        workExperienceHint: '强调编辑出版项目经验、图书策划能力、作者资源等',
        educationHint: '中文、新闻出版、文学等相关专业',
        campusExperienceHint: '突出校园刊物编辑、文学社团、写作比赛、出版社实习、文稿校对、选题策划等经历，展示文字功底和编辑能力'
    },
    'game-designer': {
        name: '游戏策划',
        icon: 'fas fa-gamepad',
        color: '#f59e0b',
        defaultTitle: '游戏策划简历',
        skillSuggestions: '游戏系统设计、数值平衡、关卡设计、剧情策划、玩家心理学、项目管理、原型制作',
        workExperienceHint: '突出游戏项目经验、设计思路、玩家反馈处理、团队协作等',
        educationHint: '计算机、游戏设计、艺术设计等相关专业',
        campusExperienceHint: '强调游戏开发社团、游戏设计比赛、独立游戏项目、游戏测试、实习等经历，展示游戏设计和团队协作能力'
    },
    'hr': {
        name: 'HR',
        icon: 'fas fa-users',
        color: '#ec4899',
        defaultTitle: '人力资源专家简历',
        skillSuggestions: '人才招聘、组织发展、员工关系、薪酬福利、培训发展、绩效管理、HRIS系统',
        workExperienceHint: '强调招聘成果、员工发展项目、组织文化建设、HR流程优化等',
        educationHint: '人力资源管理、心理学、工商管理等相关专业',
        campusExperienceHint: '突出学生会、社团管理、志愿者组织、校园招聘协助、人力资源实习等经历，展示组织协调和人际沟通能力'
    },
    'news-editor': {
        name: '新闻采编',
        icon: 'fas fa-newspaper',
        color: '#ef4444',
        defaultTitle: '新闻采编简历',
        skillSuggestions: '新闻采写、编辑校对、专题策划、媒体关系、舆情分析、摄影摄像、新媒体运营',
        workExperienceHint: '突出新闻报道作品、采访经验、专题策划能力、发稿量等',
        educationHint: '新闻学、传播学、中文等相关专业',
        campusExperienceHint: '强调校园记者、校报编辑、新闻采写实践、媒体实习、摄影比赛等经历，展示新闻敏感度和采编能力'
    },
    'administrative': {
        name: '综合行政事务',
        icon: 'fas fa-clipboard-list',
        color: '#6b7280',
        defaultTitle: '行政事务专员简历',
        skillSuggestions: '办公管理、会务组织、档案管理、采购协调、接待服务、公文写作、跨部门沟通',
        workExperienceHint: '强调行政支持经验、流程优化、成本控制、团队协作等',
        educationHint: '行政管理、文秘、工商管理等相关专业',
        campusExperienceHint: '突出学生会办公室工作、社团后勤、活动组织、行政实习等经历，展示协调能力和事务处理能力'
    }
};

// 当前状态
let currentState = {
    template: 'product-manager',
    resumeData: {
        title: '高级产品经理简历',
        personalInfo: '张明\n电话：138-0013-8000\n邮箱：zhangming@example.com\n地址：北京市海淀区',
        personalStatement: '具备5年产品管理经验，擅长从0到1打造产品，通过数据驱动决策和用户体验优化，实现业务增长。',
        workExperience: '高级产品经理 · 某科技公司\n2020年6月 - 至今 · 北京\n• 负责公司核心产品的规划与迭代，带领5人产品团队\n• 通过用户调研和数据分析，优化产品功能，提升用户留存率15%\n• 协调设计、开发、测试团队，确保产品按时高质量交付\n\n产品经理 · 某互联网公司\n2018年3月 - 2020年5月 · 上海\n• 从0到1负责新产品线规划，上线后首年实现营收500万\n• 建立产品数据监控体系，关键指标可视化率达到90%\n• 主导跨部门协作，推动产品技术架构升级',
        education: '清华大学 · 计算机科学与技术\n2014年9月 - 2018年6月 · 硕士\n研究方向：人机交互与用户体验设计',
        skills: '产品规划、用户调研、数据分析、Axure、敏捷开发、团队管理',
        campusExperience: '清华大学学生创新中心 · 项目负责人\n2016年9月 - 2018年6月 · 北京\n• 带领5人团队开发校园社交产品，用户覆盖全校30%学生\n• 通过用户调研和数据分析，优化产品功能，日活提升40%\n• 获得校级创新创业大赛一等奖\n\n北京大学产品经理俱乐部 · 副主席\n2012年9月 - 2014年6月 · 北京\n• 组织10+场产品分享会，参与人数累计超1000人\n• 协助举办校园产品设计大赛，吸引50+团队参赛\n• 与多家互联网公司建立合作关系，提供实习机会',
        additionalInfo: '• 专利：一种基于用户行为的产品推荐方法（专利号：CN2020XXXXXXX）\n• 语言能力：英语（专业八级）、日语（N2）\n• 证书：PMP项目管理专业人士认证、NPDP产品经理认证',
        photo: null,
        customSections: []
    },
    zoomLevel: 0.45,
    typography: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif',
        fontSizeMultiplier: 1,
        lineHeight: 1.2
    }
};

// DOM元素缓存
const elements = {
    templateCards: document.querySelectorAll('.template-card'),
    resumeTitle: document.getElementById('resume-title'),
    personalInfo: document.getElementById('personal-info'),
    personalStatement: document.getElementById('personal-statement'),
    workExperience: document.getElementById('work-experience'),
    campusExperience: document.getElementById('campus-experience'),
    education: document.getElementById('education'),
    skills: document.getElementById('skills'),
    additionalInfo: document.getElementById('additional-info'),
    photoUpload: document.getElementById('photo-upload'),
    photoPreview: document.getElementById('photo-preview'),
    previewBtn: document.getElementById('preview-btn'),
    downloadPdfBtn: document.getElementById('download-pdf-btn'),
    uploadResumeBtn: document.getElementById('upload-resume-btn'),
    resumeUpload: document.getElementById('resume-upload'),
    resetBtn: document.getElementById('reset-btn'),
    loadExampleBtn: document.getElementById('load-example-btn'),
    zoomInBtn: document.getElementById('zoom-in'),
    zoomOutBtn: document.getElementById('zoom-out'),
    fullscreenBtn: document.getElementById('fullscreen'),
    previewModal: document.getElementById('preview-modal'),
    closeModal: document.querySelector('.close-modal'),
    modalPreview: document.getElementById('modal-preview'),
    resumeContent: document.getElementById('resume-content'),
    customSectionsList: document.getElementById('custom-sections-list'),
    addCustomSectionBtn: document.getElementById('add-custom-section'),
    saveButton: document.getElementById('save-button'),
    loadButton: document.getElementById('load-button'),
    loadInput: document.getElementById('load-input'),
    fontFamilySelect: document.getElementById('font-family-select'),
    fontSizeSelect: document.getElementById('font-size-select'),
    lineHeightSelect: document.getElementById('line-height-select'),
    resetTypographyBtn: document.getElementById('reset-typography'),
    fontSizeHint: document.getElementById('font-size-hint')
};

// 初始化应用
function initApp() {
    // 设置初始模板
    updateTemplateUI();
    updateFormFields();
    updateResumePreview();

    // 初始化排版控件
    initTypographyControls();

    // 添加事件监听器
    setupEventListeners();

    // 初始化本地存储自动保存
    initLocalStorageAutoSave();
}

// 初始化排版控件
function initTypographyControls() {
    // 设置选择器的初始值
    if (elements.fontFamilySelect) {
        elements.fontFamilySelect.value = currentState.typography.fontFamily;
    }
    if (elements.fontSizeSelect) {
        // 根据乘数设置字号选择器
        const multiplier = currentState.typography.fontSizeMultiplier;
        if (multiplier <= 0.9) {
            elements.fontSizeSelect.value = 'small';
        } else if (multiplier <= 1.1) {
            elements.fontSizeSelect.value = 'medium';
        } else if (multiplier <= 1.3) {
            elements.fontSizeSelect.value = 'large';
        } else {
            elements.fontSizeSelect.value = 'x-large';
        }
        updateFontSizeHint();
    }
    if (elements.lineHeightSelect) {
        elements.lineHeightSelect.value = currentState.typography.lineHeight.toString();
    }

    // 应用CSS变量
    applyTypographyStyles();
}

// 更新字号提示
function updateFontSizeHint() {
    if (!elements.fontSizeHint) return;
    const value = elements.fontSizeSelect.value;
    const hints = {
        'small': '较小大小（约10-12px正文）',
        'medium': '标准大小（约12-14px正文）',
        'large': '较大大小（约14-16px正文）',
        'x-large': '特大大小（约16-18px正文）'
    };
    elements.fontSizeHint.textContent = hints[value] || '';
}

// 应用排版样式到CSS变量
function applyTypographyStyles() {
    // 更新CSS变量
    document.documentElement.style.setProperty('--resume-font-family', currentState.typography.fontFamily);
    document.documentElement.style.setProperty('--resume-font-size-multiplier', currentState.typography.fontSizeMultiplier);
    document.documentElement.style.setProperty('--resume-line-height', currentState.typography.lineHeight);
}

// 重置排版设置
function resetTypography() {
    if (confirm('确定要重置排版设置（字体、字号、行距）为默认值吗？')) {
        currentState.typography = {
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif',
            fontSizeMultiplier: 1,
            lineHeight: 1.2
        };
        initTypographyControls();
        updateResumePreview();
        showNotification('排版设置已重置为默认值', 'success');
    }
}

// 更新模板选择UI
function updateTemplateUI() {
    elements.templateCards.forEach(card => {
        const template = card.dataset.template;
        if (template === currentState.template) {
            card.classList.add('active');
        } else {
            card.classList.remove('active');
        }
    });
}

// 更新表单字段
function updateFormFields() {
    const template = resumeTemplates[currentState.template];

    elements.resumeTitle.value = currentState.resumeData.title;
    elements.personalInfo.value = currentState.resumeData.personalInfo;
    elements.personalStatement.value = currentState.resumeData.personalStatement;
    elements.workExperience.value = currentState.resumeData.workExperience;
    elements.education.value = currentState.resumeData.education;
    elements.campusExperience.value = currentState.resumeData.campusExperience;
    elements.skills.value = currentState.resumeData.skills;
    elements.additionalInfo.value = currentState.resumeData.additionalInfo;

    // 更新照片预览
    updatePhotoPreview(currentState.resumeData.photo);

    // 更新占位符提示
    elements.workExperience.placeholder = template.workExperienceHint;
    elements.campusExperience.placeholder = template.campusExperienceHint;
    elements.education.placeholder = template.educationHint;
    elements.skills.placeholder = template.skillSuggestions;

    // 更新自定义区块UI
    updateCustomSectionsUI();
}

// 更新简历预览
function updateResumePreview() {
    const template = resumeTemplates[currentState.template];
    const data = currentState.resumeData;

    // 设置技能标签颜色基于模板颜色
    const skillColor = template.color;

    // 解析个人信息
    const personalLines = data.personalInfo.split('\n');
    let contactHtml = '';
    personalLines.forEach(line => {
        if (line.trim()) {
            const [label, ...valueParts] = line.split(/[：:]/);
            const value = valueParts.join(':');
            if (value) {
                let icon = 'fas fa-user';
                if (label.includes('电话') || label.includes('手机')) icon = 'fas fa-phone';
                else if (label.includes('邮箱') || label.includes('邮件')) icon = 'fas fa-envelope';
                else if (label.includes('地址') || label.includes('住址')) icon = 'fas fa-map-marker-alt';
                else if (label.includes('LinkedIn') || label.includes('领英')) icon = 'fab fa-linkedin';
                else if (label.includes('GitHub')) icon = 'fab fa-github';

                contactHtml += `<span><i class="${icon}"></i> ${line.trim()}</span>`;
            }
        }
    });

    // 解析工作经历
    let workHtml = '';
    const workSections = data.workExperience.split('\n\n');
    workSections.forEach(section => {
        const lines = section.split('\n');
        if (lines.length >= 2) {
            const titleLine = lines[0];
            const metaLine = lines[1];
            const bullets = lines.slice(2);

            workHtml += `
                <div class="resume-item">
                    <h4>${titleLine}</h4>
                    <div class="item-meta">${metaLine}</div>
                    <ul>
                        ${bullets.filter(b => b.trim()).map(bullet => `<li>${bullet.replace('•', '').trim()}</li>`).join('')}
                    </ul>
                </div>
            `;
        }
    });

    // 解析在校经历
    let campusHtml = '';
    const campusSections = data.campusExperience.split('\n\n');
    campusSections.forEach(section => {
        const lines = section.split('\n');
        if (lines.length >= 2) {
            const titleLine = lines[0];
            const metaLine = lines[1];
            const bullets = lines.slice(2);

            campusHtml += `
                <div class="resume-item">
                    <h4>${titleLine}</h4>
                    <div class="item-meta">${metaLine}</div>
                    <ul>
                        ${bullets.filter(b => b.trim()).map(bullet => `<li>${bullet.replace('•', '').trim()}</li>`).join('')}
                    </ul>
                </div>
            `;
        }
    });

    // 解析教育背景
    let educationHtml = '';
    const eduSections = data.education.split('\n\n');
    eduSections.forEach(section => {
        const lines = section.split('\n');
        if (lines.length >= 2) {
            const schoolLine = lines[0];
            const metaLine = lines[1];
            const details = lines.slice(2).join('<br>');

            educationHtml += `
                <div class="resume-item">
                    <h4>${schoolLine}</h4>
                    <div class="item-meta">${metaLine}</div>
                    ${details ? `<p>${details}</p>` : ''}
                </div>
            `;
        }
    });

    // 解析技能
    let skillsHtml = '';
    const skillsList = data.skills.split(/[、,，]/).map(s => s.trim()).filter(s => s);
    skillsHtml = skillsList.map(skill => `<span class="skill-tag" style="background-color: ${skillColor}">${skill}</span>`).join('');

    // 解析附加信息
    let additionalHtml = '';
    if (data.additionalInfo.trim()) {
        const additionalLines = data.additionalInfo.split('\n');
        additionalHtml = additionalLines.map(line => {
            if (line.trim()) {
                return `<li>${line.replace('•', '').trim()}</li>`;
            }
            return '';
        }).filter(html => html).join('');

        if (additionalHtml) {
            additionalHtml = `
                <div class="resume-section">
                    <h3><i class="fas fa-star"></i> 附加信息</h3>
                    <ul>
                        ${additionalHtml}
                    </ul>
                </div>
            `;
        }
    }

    // 生成照片HTML
    let photoHtml = '';
    if (data.photo) {
        photoHtml = `<img src="${data.photo}" class="resume-photo-img" alt="个人照片">`;
    } else {
        photoHtml = `<div class="photo-placeholder-icon"><i class="fas fa-user-circle"></i></div>`;
    }

    // 生成自定义区块HTML
    let customSectionsHtml = '';
    if (data.customSections && data.customSections.length > 0) {
        data.customSections.forEach(section => {
            // 解析自定义区块内容，支持项目符号格式
            const contentLines = section.content.split('\n').map(line => line.trim()).filter(line => line);
            const bullets = contentLines.map(line => {
                const cleanLine = line.replace('•', '').trim();
                return `<li>${cleanLine}</li>`;
            }).join('');

            customSectionsHtml += `
                <div class="resume-section">
                    <h3><i class="fas fa-plus-circle"></i> ${section.title}</h3>
                    <ul>
                        ${bullets || `<li>${section.content}</li>`}
                    </ul>
                </div>
            `;
        });
    }

    // 生成完整简历HTML
    const resumeHtml = `
        <div class="resume-header">
            <div class="resume-header-info">
                <h1 class="resume-name">${data.personalInfo.split('\n')[0]?.replace(/[：:].*/, '') || '姓名'}</h1>
                <h2 class="resume-title">${data.title}</h2>
                ${data.personalStatement ? `<p class="personal-statement">${data.personalStatement}</p>` : ''}
                <div class="contact-info">
                    ${contactHtml || '<span><i class="fas fa-phone"></i> 请填写联系方式</span>'}
                </div>
            </div>
            <div class="resume-header-photo">
                ${photoHtml}
            </div>
        </div>

        <div class="resume-section">
            <h3><i class="fas fa-briefcase"></i> 工作经历</h3>
            ${workHtml || '<p>请填写工作经历</p>'}
        </div>

        <div class="resume-section">
            <h3><i class="fas fa-university"></i> 在校经历</h3>
            ${campusHtml || '<p>请填写在校经历</p>'}
        </div>

        <div class="resume-section">
            <h3><i class="fas fa-graduation-cap"></i> 教育背景</h3>
            ${educationHtml || '<p>请填写教育背景</p>'}
        </div>

        <div class="resume-section">
            <h3><i class="fas fa-tools"></i> 专业技能</h3>
            <div class="skills-list">
                ${skillsHtml || '<span class="skill-tag">请填写专业技能</span>'}
            </div>
        </div>

        ${additionalHtml}
        ${customSectionsHtml}
    `;

    elements.resumeContent.innerHTML = resumeHtml;

    // 更新缩放
    updateZoom();
}

// 更新缩放级别
function updateZoom() {
    const scale = currentState.zoomLevel;
    const resumePaper = elements.resumeContent.parentElement;

    // 设置CSS变量
    resumePaper.style.setProperty('--resume-scale', scale);

    // 更新尺寸和内边距
    resumePaper.style.width = `calc(794px * ${scale})`;
    resumePaper.style.height = `calc(1123px * ${scale})`;
    resumePaper.style.padding = `calc(40px * ${scale})`;
}

// 设置事件监听器
function setupEventListeners() {
    // 模板选择
    elements.templateCards.forEach(card => {
        card.addEventListener('click', () => {
            currentState.template = card.dataset.template;
            currentState.resumeData.title = resumeTemplates[currentState.template].defaultTitle;
            updateTemplateUI();
            updateFormFields();
            updateResumePreview();
        });
    });

    // 表单输入实时更新
    elements.resumeTitle.addEventListener('input', () => {
        currentState.resumeData.title = elements.resumeTitle.value;
        updateResumePreview();
    });

    elements.personalInfo.addEventListener('input', () => {
        currentState.resumeData.personalInfo = elements.personalInfo.value;
        updateResumePreview();
    });

    elements.personalStatement.addEventListener('input', () => {
        currentState.resumeData.personalStatement = elements.personalStatement.value;
        updateResumePreview();
    });

    elements.workExperience.addEventListener('input', () => {
        currentState.resumeData.workExperience = elements.workExperience.value;
        updateResumePreview();
    });

    elements.education.addEventListener('input', () => {
        currentState.resumeData.education = elements.education.value;
        updateResumePreview();
    });

    elements.campusExperience.addEventListener('input', () => {
        currentState.resumeData.campusExperience = elements.campusExperience.value;
        updateResumePreview();
    });

    elements.skills.addEventListener('input', () => {
        currentState.resumeData.skills = elements.skills.value;
        updateResumePreview();
    });

    elements.additionalInfo.addEventListener('input', () => {
        currentState.resumeData.additionalInfo = elements.additionalInfo.value;
        updateResumePreview();
    });

    // 预览按钮
    elements.previewBtn.addEventListener('click', showFullscreenPreview);

    // 下载PDF按钮
    elements.downloadPdfBtn.addEventListener('click', downloadAsPDF);

    // 上传简历按钮
    elements.uploadResumeBtn.addEventListener('click', () => {
        elements.resumeUpload.click();
    });

    elements.resumeUpload.addEventListener('change', handleFileUpload);

    // 照片上传
    elements.photoUpload.addEventListener('change', handlePhotoUpload);

    // 重置按钮
    elements.resetBtn.addEventListener('click', resetForm);

    // 加载示例按钮
    elements.loadExampleBtn.addEventListener('click', loadExampleData);

    // 排版控制
    if (elements.fontFamilySelect) {
        elements.fontFamilySelect.addEventListener('change', () => {
            currentState.typography.fontFamily = elements.fontFamilySelect.value;
            applyTypographyStyles();
            updateResumePreview();
        });
    }
    if (elements.fontSizeSelect) {
        elements.fontSizeSelect.addEventListener('change', () => {
            const value = elements.fontSizeSelect.value;
            const multipliers = {
                'small': 0.8,
                'medium': 1,
                'large': 1.2,
                'x-large': 1.4
            };
            currentState.typography.fontSizeMultiplier = multipliers[value] || 1;
            updateFontSizeHint();
            applyTypographyStyles();
            updateResumePreview();
        });
    }
    if (elements.lineHeightSelect) {
        elements.lineHeightSelect.addEventListener('change', () => {
            currentState.typography.lineHeight = parseFloat(elements.lineHeightSelect.value);
            applyTypographyStyles();
            updateResumePreview();
        });
    }
    if (elements.resetTypographyBtn) {
        elements.resetTypographyBtn.addEventListener('click', resetTypography);
    }

    // 缩放控制
    elements.zoomInBtn.addEventListener('click', () => {
        if (currentState.zoomLevel < 0.7) {
            currentState.zoomLevel += 0.05;
            updateZoom();
        }
    });

    elements.zoomOutBtn.addEventListener('click', () => {
        if (currentState.zoomLevel > 0.2) {
            currentState.zoomLevel -= 0.05;
            updateZoom();
        }
    });

    elements.fullscreenBtn.addEventListener('click', showFullscreenPreview);

    // 模态框控制
    elements.closeModal.addEventListener('click', () => {
        elements.previewModal.style.display = 'none';
    });

    elements.previewModal.addEventListener('click', (e) => {
        if (e.target === elements.previewModal) {
            elements.previewModal.style.display = 'none';
        }
    });

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && elements.previewModal.style.display === 'flex') {
            elements.previewModal.style.display = 'none';
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
            e.preventDefault();
            downloadAsPDF();
        }
    });

    // 自定义区块控制
    if (elements.addCustomSectionBtn) {
        elements.addCustomSectionBtn.addEventListener('click', addCustomSection);
    }

    // 保存按钮
    if (elements.saveButton) {
        elements.saveButton.addEventListener('click', saveResumeData);
    }

    // 加载按钮
    if (elements.loadButton) {
        elements.loadButton.addEventListener('click', () => {
            elements.loadInput.click();
        });
    }

    // 文件输入变化事件
    if (elements.loadInput) {
        elements.loadInput.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (file) {
                loadResumeDataFromFile(file);
                // 重置文件输入，允许再次选择同一文件
                event.target.value = '';
            }
        });
    }
}

// 显示全屏预览
function showFullscreenPreview() {
    // 复制简历内容到模态框
    const modalContent = elements.resumeContent.cloneNode(true);
    modalContent.classList.add('pdf-export'); // 使用PDF导出样式
    modalContent.style.width = '794px';
    modalContent.style.height = '1123px';
    modalContent.style.transform = 'none';
    modalContent.style.padding = '40px';
    modalContent.style.setProperty('--resume-scale', '1', 'important');

    // 清除可能影响布局的内联样式
    modalContent.querySelectorAll('*').forEach(el => {
        el.style.fontSize = '';
        el.style.padding = '';
        el.style.margin = '';
        el.style.gap = '';
        el.style.borderWidth = '';
        el.style.width = '';
        el.style.height = '';
    });

    // 确保模态框容器正确显示
    elements.modalPreview.style.display = 'flex';
    elements.modalPreview.style.justifyContent = 'center';
    elements.modalPreview.style.alignItems = 'flex-start';
    elements.modalPreview.style.padding = '20px';

    elements.modalPreview.innerHTML = '';
    elements.modalPreview.appendChild(modalContent);
    elements.previewModal.style.display = 'flex';
}

// 下载为PDF
async function downloadAsPDF() {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'px',
            format: [794, 1123]
        });

        // 创建临时元素用于html2canvas
        const tempElement = elements.resumeContent.cloneNode(true);
        tempElement.classList.add('pdf-export');
        tempElement.style.width = '794px';
        tempElement.style.height = '1123px';
        tempElement.style.padding = '40px';
        tempElement.style.position = 'absolute';
        tempElement.style.left = '-9999px';
        tempElement.style.top = '0';
        document.body.appendChild(tempElement);

        // 确保PDF导出样式生效
        tempElement.style.setProperty('--resume-scale', '1', 'important');

        // 使用html2canvas渲染
        const canvas = await html2canvas(tempElement, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });

        document.body.removeChild(tempElement);

        // 将canvas添加到PDF
        const imgData = canvas.toDataURL('image/png');
        doc.addImage(imgData, 'PNG', 0, 0, 794, 1123);

        // 下载PDF
        const fileName = `${currentState.resumeData.title || 'resume'}.pdf`;
        doc.save(fileName);

        showNotification('简历PDF下载成功！', 'success');
    } catch (error) {
        console.error('PDF生成错误:', error);
        showNotification('PDF生成失败，请重试', 'error');
    }
}

// 处理文件上传
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const content = e.target.result;

            // 简单解析文本内容
            if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
                parseTextResume(content);
            } else if (file.type === 'application/pdf') {
                showNotification('PDF解析需要额外库支持，请手动复制内容到表单中', 'info');
            } else {
                showNotification('文件格式不支持，请使用TXT格式', 'warning');
            }

            // 重置文件输入
            elements.resumeUpload.value = '';
        } catch (error) {
            console.error('文件解析错误:', error);
            showNotification('文件解析失败', 'error');
        }
    };

    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        reader.readAsText(file);
    } else {
        showNotification('暂不支持此文件格式', 'warning');
    }
}

// 处理照片上传
function handlePhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // 检查文件类型
    if (!file.type.match('image.*')) {
        showNotification('请选择图片文件 (JPEG, PNG等)', 'warning');
        return;
    }

    // 检查文件大小 (限制2MB)
    if (file.size > 2 * 1024 * 1024) {
        showNotification('图片大小不能超过2MB', 'warning');
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const photoData = e.target.result;

            // 更新表单预览
            updatePhotoPreview(photoData);

            // 更新状态
            currentState.resumeData.photo = photoData;

            // 更新简历预览
            updateResumePreview();

            showNotification('照片上传成功', 'success');
        } catch (error) {
            console.error('照片处理错误:', error);
            showNotification('照片处理失败', 'error');
        }
    };

    reader.onerror = function() {
        showNotification('照片读取失败', 'error');
    };

    reader.readAsDataURL(file);
}

// 更新照片预览
function updatePhotoPreview(photoData) {
    if (photoData) {
        elements.photoPreview.innerHTML = `<img src="${photoData}" alt="照片预览">`;
    } else {
        elements.photoPreview.innerHTML = `
            <div class="photo-placeholder">
                <i class="fas fa-user-circle"></i>
                <span>暂无照片</span>
            </div>
        `;
    }
}

// 解析文本简历
function parseTextResume(text) {
    // 简单尝试解析常见的简历格式
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);

    // 这里可以添加更复杂的解析逻辑
    // 目前简单地将所有内容放到工作经历中
    currentState.resumeData.workExperience = lines.join('\n');

    // 更新表单和预览
    updateFormFields();
    updateResumePreview();

    showNotification('简历内容已加载，请检查并调整', 'success');
}

// 加载示例数据
function loadExampleData() {
    if (window.resumeExamples && window.resumeExamples[currentState.template]) {
        const example = window.resumeExamples[currentState.template];

        if (confirm(`是否加载${resumeTemplates[currentState.template].name}示例数据？当前内容将被替换。`)) {
            currentState.resumeData = {
                title: example.title || resumeTemplates[currentState.template].defaultTitle,
                personalInfo: example.personalInfo || '',
                personalStatement: example.personalStatement || '',
                workExperience: example.workExperience || '',
                education: example.education || '',
                campusExperience: example.campusExperience || '',
                skills: example.skills || '',
                additionalInfo: example.additionalInfo || '',
                photo: currentState.resumeData.photo || null,
                customSections: []
            };

            updateFormFields();
            updateResumePreview();

            showNotification('示例数据加载成功！', 'success');
        }
    } else {
        showNotification('暂无此模板的示例数据', 'warning');
    }
}

// 重置表单
function resetForm() {
    if (confirm('确定要重置所有内容吗？当前编辑的内容将丢失。')) {
        currentState.resumeData = {
            title: resumeTemplates[currentState.template].defaultTitle,
            personalInfo: '',
            personalStatement: '',
            workExperience: '',
            education: '',
            campusExperience: '',
            skills: '',
            additionalInfo: '',
            photo: null,
            customSections: []
        };

        // 更新照片预览
        updatePhotoPreview(null);

        updateFormFields();
        updateResumePreview();

        showNotification('表单已重置', 'info');
    }
}

// 显示通知
function showNotification(message, type = 'info') {
    // 移除现有的通知
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // 创建新通知
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    // 添加样式
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 8px;
            background: white;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            border-left: 4px solid #2563eb;
        }
        .notification-success {
            border-left-color: #10b981;
        }
        .notification-error {
            border-left-color: #ef4444;
        }
        .notification-warning {
            border-left-color: #f59e0b;
        }
        .notification-info {
            border-left-color: #3b82f6;
        }
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // 3秒后自动移除
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}

// 添加自定义区块
function addCustomSection() {
    const sectionId = 'custom-section-' + Date.now();
    const newSection = {
        id: sectionId,
        title: '自定义区块标题',
        content: '自定义区块内容'
    };

    currentState.resumeData.customSections.push(newSection);
    updateCustomSectionsUI();
    updateResumePreview();
    showNotification('已添加自定义区块', 'success');
}

// 上移自定义区块
function moveCustomSectionUp(sectionId) {
    const sections = currentState.resumeData.customSections;
    const index = sections.findIndex(s => s.id === sectionId);
    if (index > 0) {
        // 交换位置
        [sections[index], sections[index - 1]] = [sections[index - 1], sections[index]];
        updateCustomSectionsUI();
        updateResumePreview();
        showNotification('区块已上移', 'info');
    }
}

// 下移自定义区块
function moveCustomSectionDown(sectionId) {
    const sections = currentState.resumeData.customSections;
    const index = sections.findIndex(s => s.id === sectionId);
    if (index < sections.length - 1) {
        // 交换位置
        [sections[index], sections[index + 1]] = [sections[index + 1], sections[index]];
        updateCustomSectionsUI();
        updateResumePreview();
        showNotification('区块已下移', 'info');
    }
}

// 删除自定义区块
function removeCustomSection(sectionId) {
    if (confirm('确定要删除这个区块吗？')) {
        currentState.resumeData.customSections = currentState.resumeData.customSections.filter(section => section.id !== sectionId);
        updateCustomSectionsUI();
        updateResumePreview();
        showNotification('已删除自定义区块', 'info');
    }
}

// 更新自定义区块UI
function updateCustomSectionsUI() {
    const sectionsList = elements.customSectionsList;
    if (!sectionsList) return;

    sectionsList.innerHTML = '';

    currentState.resumeData.customSections.forEach((section, index) => {
        const sectionElement = document.createElement('div');
        sectionElement.className = 'custom-section-item';

        sectionElement.innerHTML = `
            <div class="custom-section-header">
                <strong>区块 ${index + 1}</strong>
                <div class="custom-section-actions">
                    <button type="button" class="move-up" data-id="${section.id}" ${index === 0 ? 'disabled' : ''} title="上移">
                        <i class="fas fa-arrow-up"></i>
                    </button>
                    <button type="button" class="move-down" data-id="${section.id}" ${index === currentState.resumeData.customSections.length - 1 ? 'disabled' : ''} title="下移">
                        <i class="fas fa-arrow-down"></i>
                    </button>
                    <button type="button" class="delete-custom-section" data-id="${section.id}">
                        <i class="fas fa-trash"></i> 删除
                    </button>
                </div>
            </div>
            <div class="custom-section-content-wrapper">
                <input type="text" class="custom-section-title custom-section-title-input" data-id="${section.id}" value="${section.title}" placeholder="区块标题">
                <textarea class="custom-section-content custom-section-content-input" data-id="${section.id}" placeholder="区块内容" rows="3">${section.content}</textarea>
            </div>
        `;

        sectionsList.appendChild(sectionElement);
    });

    // 为所有删除按钮添加事件监听器
    document.querySelectorAll('.delete-custom-section').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const sectionId = e.target.closest('.delete-custom-section').dataset.id;
            removeCustomSection(sectionId);
        });
    });

    // 为上移按钮添加事件监听器
    document.querySelectorAll('.move-up').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const sectionId = e.target.closest('.move-up').dataset.id;
            moveCustomSectionUp(sectionId);
        });
    });

    // 为下移按钮添加事件监听器
    document.querySelectorAll('.move-down').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const sectionId = e.target.closest('.move-down').dataset.id;
            moveCustomSectionDown(sectionId);
        });
    });

    // 为标题和内容输入框添加事件监听器
    document.querySelectorAll('.custom-section-title').forEach(input => {
        input.addEventListener('input', (e) => {
            const sectionId = e.target.dataset.id;
            const section = currentState.resumeData.customSections.find(s => s.id === sectionId);
            if (section) {
                section.title = e.target.value;
                updateResumePreview();
            }
        });
    });

    document.querySelectorAll('.custom-section-content').forEach(textarea => {
        textarea.addEventListener('input', (e) => {
            const sectionId = e.target.dataset.id;
            const section = currentState.resumeData.customSections.find(s => s.id === sectionId);
            if (section) {
                section.content = e.target.value;
                updateResumePreview();
            }
        });
    });
}

// 保存简历数据到本地文件
function saveResumeData() {
    try {
        // 准备要保存的数据，可以排除照片base64数据以减少文件大小
        const saveData = {
            template: currentState.template,
            resumeData: {
                ...currentState.resumeData,
                photo: null // 不保存照片base64，因为可能很大
            },
            zoomLevel: currentState.zoomLevel,
            typography: currentState.typography,
            saveTime: new Date().toISOString(),
            version: '1.0'
        };

        // 转换为JSON字符串
        const jsonStr = JSON.stringify(saveData, null, 2);

        // 创建Blob并下载
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const safeTitle = (currentState.resumeData.title || '未命名').replace(/[\\/:*?"<>|]/g, '_');
        a.download = `简历_${safeTitle}_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showNotification('简历数据已保存到本地文件', 'success');
    } catch (error) {
        console.error('保存失败:', error);
        showNotification('保存失败，请重试', 'error');
    }
}

// 从本地文件加载简历数据
function loadResumeDataFromFile(file) {
    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const jsonData = JSON.parse(e.target.result);

            // 验证数据格式
            if (!jsonData.template || !jsonData.resumeData) {
                throw new Error('文件格式不正确');
            }

            // 更新当前状态
            currentState.template = jsonData.template || currentState.template;
            // 从加载的数据中排除照片字段，保持现有照片
            const { photo, ...resumeDataWithoutPhoto } = jsonData.resumeData;
            currentState.resumeData = {
                ...currentState.resumeData,
                ...resumeDataWithoutPhoto
            };
            currentState.zoomLevel = jsonData.zoomLevel || currentState.zoomLevel;
            if (jsonData.typography) {
                currentState.typography = {
                    ...currentState.typography,
                    ...jsonData.typography
                };
            }

            // 更新UI
            updateTemplateUI();
            updateFormFields();
            updateResumePreview();
            initTypographyControls();

            showNotification('简历数据已成功加载', 'success');
        } catch (error) {
            console.error('加载失败:', error);
            showNotification('文件格式不正确或已损坏', 'error');
        }
    };

    reader.onerror = function() {
        showNotification('文件读取失败', 'error');
    };

    reader.readAsText(file);
}

// 初始化本地存储自动保存（可选）
function initLocalStorageAutoSave() {
    // 尝试从localStorage加载已保存的数据
    const savedData = localStorage.getItem('resumeBuilderData');
    if (savedData) {
        if (confirm('检测到上次保存的简历数据，是否加载？')) {
            try {
                const jsonData = JSON.parse(savedData);
                currentState.template = jsonData.template || currentState.template;
                // 从加载的数据中排除照片字段，保持现有照片
                const { photo, ...resumeDataWithoutPhoto } = jsonData.resumeData;
                currentState.resumeData = {
                    ...currentState.resumeData,
                    ...resumeDataWithoutPhoto
                };
                currentState.zoomLevel = jsonData.zoomLevel || currentState.zoomLevel;
                if (jsonData.typography) {
                    currentState.typography = {
                        ...currentState.typography,
                        ...jsonData.typography
                    };
                }

                updateTemplateUI();
                updateFormFields();
                updateResumePreview();
                initTypographyControls();
                showNotification('已恢复上次编辑的内容', 'success');
            } catch (error) {
                console.error('恢复数据失败:', error);
                localStorage.removeItem('resumeBuilderData');
            }
        }
    }

    // 监听表单变化，自动保存到localStorage（节流）
    let saveTimeout;
    function autoSave() {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            try {
                const saveData = {
                    template: currentState.template,
                    resumeData: {
                        ...currentState.resumeData,
                        photo: null // 不保存照片到localStorage
                    },
                    zoomLevel: currentState.zoomLevel,
                    typography: currentState.typography,
                    saveTime: new Date().toISOString()
                };
                localStorage.setItem('resumeBuilderData', JSON.stringify(saveData));
            } catch (error) {
                console.error('自动保存失败:', error);
            }
        }, 2000);
    }

    // 监听所有表单输入
    const inputs = [
        elements.resumeTitle,
        elements.personalInfo,
        elements.personalStatement,
        elements.workExperience,
        elements.education,
        elements.campusExperience,
        elements.skills,
        elements.additionalInfo
    ];

    inputs.forEach(input => {
        if (input) {
            input.addEventListener('input', autoSave);
        }
    });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initApp);

// 添加CSS动画样式
const animationStyles = document.createElement('style');
animationStyles.textContent = `
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(animationStyles);