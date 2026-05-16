let resumeData = {
    name: '',
    phone: '',
    email: '',
    jobObjective: '',
    city: '',
    experiences: [],
    educations: [],
    skills: '',
    projects: [],
    summary: ''
};

let currentResumeId = null;
let currentTemplate = 'modern';
let debounceTimer = null;

const resumeTemplates = {
    modern: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: 'Segoe UI', sans-serif; color: #333; line-height: 1.6; padding: 40px; max-width: 800px; margin: 0 auto; }
                .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #667eea; }
                .name { font-size: 32px; font-weight: 700; color: #667eea; margin-bottom: 10px; }
                .contact { font-size: 14px; color: #666; }
                .contact span { margin: 0 10px; }
                .section { margin-bottom: 25px; }
                .section-title { font-size: 18px; font-weight: 600; color: #667eea; margin-bottom: 15px; padding-bottom: 5px; border-bottom: 2px solid #f0f0f0; }
                .item { margin-bottom: 15px; }
                .item-header { display: flex; justify-content: space-between; margin-bottom: 5px; }
                .item-title { font-weight: 600; }
                .item-date { color: #888; font-size: 14px; }
                .item-subtitle { color: #555; font-size: 14px; }
                .item-desc { font-size: 14px; color: #666; margin-top: 8px; }
                .skills-list { display: flex; flex-wrap: wrap; gap: 10px; }
                .skill-tag { background: #f0f5ff; color: #667eea; padding: 4px 12px; border-radius: 15px; font-size: 13px; }
                .summary-text { font-size: 14px; color: #555; line-height: 1.8; }
                .resume-preview { width: 100%; }
                @media print { 
                    body { padding: 20px; max-width: 100%; }
                    .resume-preview { width: 100% !important; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="name">{{name}}</div>
                <div class="contact">
                    <span>📞 {{phone}}</span>
                    <span>📧 {{email}}</span>
                    <span>📍 {{city}}</span>
                    <span>🎯 {{jobObjective}}</span>
                </div>
            </div>
            {{#if experiences}}
            <div class="section">
                <div class="section-title">💼 工作经历</div>
                {{#each experiences}}
                <div class="item">
                    <div class="item-header">
                        <span class="item-title">{{company}}</span>
                        <span class="item-date">{{startDate}} - {{endDate}}</span>
                    </div>
                    <div class="item-subtitle">{{position}}</div>
                    <div class="item-desc">{{description}}</div>
                </div>
                {{/each}}
            </div>
            {{/if}}
            {{#if projects}}
            <div class="section">
                <div class="section-title">🚀 项目经历</div>
                {{#each projects}}
                <div class="item">
                    <div class="item-header">
                        <span class="item-title">{{name}}</span>
                        <span class="item-date">{{date}}</span>
                    </div>
                    <div class="item-subtitle">{{role}}</div>
                    <div class="item-desc">{{description}}</div>
                </div>
                {{/each}}
            </div>
            {{/if}}
            {{#if educations}}
            <div class="section">
                <div class="section-title">🎓 教育背景</div>
                {{#each educations}}
                <div class="item">
                    <div class="item-header">
                        <span class="item-title">{{school}}</span>
                        <span class="item-date">{{startDate}} - {{endDate}}</span>
                    </div>
                    <div class="item-subtitle">{{degree}} · {{major}}</div>
                </div>
                {{/each}}
            </div>
            {{/if}}
            {{#if skills}}
            <div class="section">
                <div class="section-title">⚡ 技能特长</div>
                <div class="skills-list">
                    {{#each skillsArr}}
                    <span class="skill-tag">{{this}}</span>
                    {{/each}}
                </div>
            </div>
            {{/if}}
            {{#if summary}}
            <div class="section">
                <div class="section-title">📝 自我评价</div>
                <div class="summary-text">{{summary}}</div>
            </div>
            {{/if}}
        </body>
        </html>
    `,
    classic: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: 'Times New Roman', serif; color: #2c3e50; line-height: 1.6; padding: 50px; max-width: 800px; margin: 0 auto; }
                .header { text-align: center; margin-bottom: 40px; }
                .name { font-size: 36px; font-weight: 700; letter-spacing: 2px; margin-bottom: 15px; text-transform: uppercase; }
                .contact { font-size: 14px; border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 10px 0; }
                .contact span { margin: 0 15px; }
                .section { margin-bottom: 30px; }
                .section-title { font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 15px; border-bottom: 1px solid #000; padding-bottom: 5px; }
                .item { margin-bottom: 15px; }
                .item-header { display: flex; justify-content: space-between; margin-bottom: 5px; }
                .item-title { font-weight: 700; }
                .item-date { font-style: italic; }
                .item-subtitle { font-size: 14px; }
                .item-desc { font-size: 14px; margin-top: 5px; }
                .skills-list { line-height: 2; }
                .summary-text { text-indent: 2em; line-height: 1.8; }
                .resume-preview { width: 100%; }
                @media print { 
                    body { padding: 30px; max-width: 100%; }
                    .resume-preview { width: 100% !important; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="name">{{name}}</div>
                <div class="contact">
                    <span>{{phone}}</span>
                    <span>{{email}}</span>
                    <span>{{city}}</span>
                    <span>{{jobObjective}}</span>
                </div>
            </div>
            {{#if experiences}}
            <div class="section">
                <div class="section-title">工作经历</div>
                {{#each experiences}}
                <div class="item">
                    <div class="item-header">
                        <span class="item-title">{{company}}</span>
                        <span class="item-date">{{startDate}} - {{endDate}}</span>
                    </div>
                    <div class="item-subtitle">{{position}}</div>
                    <div class="item-desc">{{description}}</div>
                </div>
                {{/each}}
            </div>
            {{/if}}
            {{#if projects}}
            <div class="section">
                <div class="section-title">项目经历</div>
                {{#each projects}}
                <div class="item">
                    <div class="item-header">
                        <span class="item-title">{{name}}</span>
                        <span class="item-date">{{date}}</span>
                    </div>
                    <div class="item-subtitle">{{role}}</div>
                    <div class="item-desc">{{description}}</div>
                </div>
                {{/each}}
            </div>
            {{/if}}
            {{#if educations}}
            <div class="section">
                <div class="section-title">教育背景</div>
                {{#each educations}}
                <div class="item">
                    <div class="item-header">
                        <span class="item-title">{{school}}</span>
                        <span class="item-date">{{startDate}} - {{endDate}}</span>
                    </div>
                    <div class="item-subtitle">{{degree}} · {{major}}</div>
                </div>
                {{/each}}
            </div>
            {{/if}}
            {{#if skills}}
            <div class="section">
                <div class="section-title">技能特长</div>
                <div class="skills-list">{{skills}}</div>
            </div>
            {{/if}}
            {{#if summary}}
            <div class="section">
                <div class="section-title">自我评价</div>
                <div class="summary-text">{{summary}}</div>
            </div>
            {{/if}}
        </body>
        </html>
    `,
    creative: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: 'Arial', sans-serif; color: #333; line-height: 1.6; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); }
                .resume-container { max-width: 800px; margin: 0 auto; background: white; box-shadow: 0 10px 40px rgba(0,0,0,0.1); }
                .sidebar { width: 35%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 30px; float: left; min-height: 100vh; }
                .main-content { width: 65%; float: left; padding: 40px 30px; }
                .clearfix::after { content: ''; display: table; clear: both; }
                .sidebar .name { font-size: 28px; font-weight: 700; margin-bottom: 20px; }
                .sidebar .contact-item { margin-bottom: 15px; font-size: 14px; }
                .sidebar .section-title { font-size: 16px; font-weight: 600; margin: 25px 0 15px 0; padding-bottom: 8px; border-bottom: 2px solid rgba(255,255,255,0.3); }
                .main-content .section-title { font-size: 18px; font-weight: 700; color: #667eea; margin-bottom: 20px; padding-bottom: 8px; border-bottom: 2px solid #667eea; }
                .item { margin-bottom: 20px; }
                .item-title { font-weight: 600; font-size: 16px; }
                .item-subtitle { color: #666; font-size: 14px; margin: 3px 0; }
                .item-date { color: #888; font-size: 13px; }
                .item-desc { font-size: 14px; color: #555; margin-top: 8px; }
                .skill-item { background: rgba(255,255,255,0.2); padding: 5px 10px; border-radius: 15px; font-size: 13px; display: inline-block; margin: 3px; }
                .summary-text { font-size: 14px; line-height: 1.8; color: #555; }
                .resume-preview { width: 100%; }
                @media print { 
                    body { background: white; }
                    .resume-container { box-shadow: none; max-width: 100%; }
                    .resume-preview { width: 100% !important; }
                    .editor-panel { display: none !important; }
                }
            </style>
        </head>
        <body>
            <div class="resume-container clearfix">
                <div class="sidebar">
                    <div class="name">{{name}}</div>
                    <div class="contact-item">📞 {{phone}}</div>
                    <div class="contact-item">📧 {{email}}</div>
                    <div class="contact-item">📍 {{city}}</div>
                    <div class="contact-item">🎯 {{jobObjective}}</div>
                    {{#if skills}}
                    <div class="section-title">⚡ 技能</div>
                    <div>
                        {{#each skillsArr}}
                        <span class="skill-item">{{this}}</span>
                        {{/each}}
                    </div>
                    {{/if}}
                </div>
                <div class="main-content">
                    {{#if experiences}}
                    <div class="section">
                        <div class="section-title">💼 工作经历</div>
                        {{#each experiences}}
                        <div class="item">
                            <div class="item-title">{{company}}</div>
                            <div class="item-subtitle">{{position}}</div>
                            <div class="item-date">{{startDate}} - {{endDate}}</div>
                            <div class="item-desc">{{description}}</div>
                        </div>
                        {{/each}}
                    </div>
                    {{/if}}
                    {{#if projects}}
                    <div class="section">
                        <div class="section-title">🚀 项目经历</div>
                        {{#each projects}}
                        <div class="item">
                            <div class="item-title">{{name}}</div>
                            <div class="item-subtitle">{{role}}</div>
                            <div class="item-date">{{date}}</div>
                            <div class="item-desc">{{description}}</div>
                        </div>
                        {{/each}}
                    </div>
                    {{/if}}
                    {{#if educations}}
                    <div class="section">
                        <div class="section-title">🎓 教育背景</div>
                        {{#each educations}}
                        <div class="item">
                            <div class="item-title">{{school}}</div>
                            <div class="item-subtitle">{{degree}} · {{major}}</div>
                            <div class="item-date">{{startDate}} - {{endDate}}</div>
                        </div>
                        {{/each}}
                    </div>
                    {{/if}}
                    {{#if summary}}
                    <div class="section">
                        <div class="section-title">📝 自我评价</div>
                        <div class="summary-text">{{summary}}</div>
                    </div>
                    {{/if}}
                </div>
            </div>
        </body>
        </html>
    `
};

function renderTemplate(template, data) {
    let result = template;
    result = result.replace(/{{name}}/g, data.name || '');
    result = result.replace(/{{phone}}/g, data.phone || '');
    result = result.replace(/{{email}}/g, data.email || '');
    result = result.replace(/{{jobObjective}}/g, data.jobObjective || '');
    result = result.replace(/{{city}}/g, data.city || '');
    result = result.replace(/{{skills}}/g, data.skills || '');
    result = result.replace(/{{summary}}/g, data.summary || '');
    
    const skillsArr = data.skills ? data.skills.split('\n').filter(s => s.trim()) : [];
    data.skillsArr = skillsArr;
    
    const eachRegex = /{{#each (\w+)}}([\s\S]*?){{\/each}}/g;
    let match;
    while ((match = eachRegex.exec(template)) !== null) {
        const listName = match[1];
        const itemTemplate = match[2];
        let itemsHtml = '';
        const items = data[listName] || [];
        items.forEach(item => {
            let itemHtml = itemTemplate;
            for (let key in item) {
                itemHtml = itemHtml.replace(new RegExp(`{{${key}}}`, 'g'), item[key] || '');
            }
            itemsHtml += itemHtml;
        });
        result = result.replace(match[0], itemsHtml);
    }
    
    const ifRegex = /{{#if (\w+)}}([\s\S]*?){{\/if}}/g;
    while ((match = ifRegex.exec(result)) !== null) {
        const fieldName = match[1];
        const content = match[2];
        const hasContent = data[fieldName] && data[fieldName].length > 0;
        result = result.replace(match[0], hasContent ? content : '');
    }
    
    return result;
}

function updatePreview() {
    const frame = document.getElementById('previewFrame');
    const html = renderTemplate(resumeTemplates[currentTemplate], resumeData);
    frame.srcdoc = html;
}

function debounceUpdate() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(updatePreview, 500);
}

function setupDragDrop(container, listType) {
    let draggedItem = null;
    
    container.querySelectorAll('[draggable="true"]').forEach(item => {
        item.addEventListener('dragstart', function(e) {
            draggedItem = this;
            this.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });
        
        item.addEventListener('dragend', function(e) {
            this.classList.remove('dragging');
            draggedItem = null;
        });
        
        item.addEventListener('dragover', function(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        });
        
        item.addEventListener('drop', function(e) {
            e.preventDefault();
            if (draggedItem && draggedItem !== this) {
                const list = resumeData[listType];
                const fromIndex = parseInt(draggedItem.dataset.index);
                const toIndex = parseInt(this.dataset.index);
                
                const [movedItem] = list.splice(fromIndex, 1);
                list.splice(toIndex, 0, movedItem);
                
                const sortOrder = list.map((item, index) => ({
                    id: item.id,
                    sort_order: index
                }));
                
                if (currentResumeId) {
                    fetch('/api/items/sort', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            resume_id: currentResumeId,
                            list_type: listType,
                            sort_order: sortOrder
                        })
                    }).catch(err => console.log('排序更新:', err));
                }
                
                if (listType === 'experiences') renderExperiences();
                else if (listType === 'educations') renderEducations();
                else if (listType === 'projects') renderProjects();
                
                debounceUpdate();
            }
        });
    });
}

function collectFormData() {
    resumeData.resumeName = document.getElementById('resumeName').value;
    resumeData.name = document.getElementById('name').value;
    resumeData.phone = document.getElementById('phone').value;
    resumeData.email = document.getElementById('email').value;
    resumeData.jobObjective = document.getElementById('jobObjective').value;
    resumeData.city = document.getElementById('city').value;
    resumeData.skills = document.getElementById('skills').value;
    resumeData.summary = document.getElementById('summary').value;
}

function renderExperiences() {
    const container = document.getElementById('experienceList');
    container.innerHTML = resumeData.experiences.map((exp, index) => `
        <div class="experience-item" draggable="true" data-index="${index}" data-id="${exp.id}">
            <div class="item-header">
                <span class="drag-handle">☰ 工作经历 #${index + 1}</span>
                <div class="item-actions">
                    <button onclick="moveExperience(${index}, -1)" ${index === 0 ? 'disabled' : ''}>↑</button>
                    <button onclick="moveExperience(${index}, 1)" ${index === resumeData.experiences.length - 1 ? 'disabled' : ''}>↓</button>
                    <button onclick="deleteExperience(${index})" class="btn-danger">×</button>
                </div>
            </div>
            <div class="form-group">
                <label>公司名称</label>
                <input type="text" value="${exp.company || ''}" onchange="updateExperience(${index}, 'company', this.value)">
            </div>
            <div class="form-group">
                <label>职位</label>
                <input type="text" value="${exp.position || ''}" onchange="updateExperience(${index}, 'position', this.value)">
            </div>
            <div class="form-group" style="display: flex; gap: 10px;">
                <div style="flex: 1;">
                    <label>开始时间</label>
                    <input type="text" value="${exp.startDate || ''}" placeholder="2020-01" onchange="updateExperience(${index}, 'startDate', this.value)">
                </div>
                <div style="flex: 1;">
                    <label>结束时间</label>
                    <input type="text" value="${exp.endDate || ''}" placeholder="至今" onchange="updateExperience(${index}, 'endDate', this.value)">
                </div>
            </div>
            <div class="form-group">
                <label>工作描述</label>
                <textarea rows="3" onchange="updateExperience(${index}, 'description', this.value)">${exp.description || ''}</textarea>
            </div>
        </div>
    `).join('');
    
    setupDragDrop(container, 'experiences');
}

function addExperience() {
    const id = Date.now() + Math.random();
    resumeData.experiences.push({ id, company: '', position: '', startDate: '', endDate: '', description: '' });
    renderExperiences();
    debounceUpdate();
}

function updateExperience(index, field, value) {
    resumeData.experiences[index][field] = value;
    debounceUpdate();
}

function moveExperience(index, direction) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= resumeData.experiences.length) return;
    [resumeData.experiences[index], resumeData.experiences[newIndex]] = 
    [resumeData.experiences[newIndex], resumeData.experiences[index]];
    renderExperiences();
    debounceUpdate();
}

function deleteExperience(index) {
    resumeData.experiences.splice(index, 1);
    renderExperiences();
    debounceUpdate();
}

function renderEducations() {
    const container = document.getElementById('educationList');
    container.innerHTML = resumeData.educations.map((edu, index) => `
        <div class="education-item" draggable="true" data-index="${index}" data-id="${edu.id}">
            <div class="item-header">
                <span class="drag-handle">☰ 教育经历 #${index + 1}</span>
                <div class="item-actions">
                    <button onclick="moveEducation(${index}, -1)" ${index === 0 ? 'disabled' : ''}>↑</button>
                    <button onclick="moveEducation(${index}, 1)" ${index === resumeData.educations.length - 1 ? 'disabled' : ''}>↓</button>
                    <button onclick="deleteEducation(${index})" class="btn-danger">×</button>
                </div>
            </div>
            <div class="form-group">
                <label>学校名称</label>
                <input type="text" value="${edu.school || ''}" onchange="updateEducation(${index}, 'school', this.value)">
            </div>
            <div class="form-group">
                <label>专业</label>
                <input type="text" value="${edu.major || ''}" onchange="updateEducation(${index}, 'major', this.value)">
            </div>
            <div class="form-group">
                <label>学历</label>
                <input type="text" value="${edu.degree || ''}" onchange="updateEducation(${index}, 'degree', this.value)">
            </div>
            <div class="form-group" style="display: flex; gap: 10px;">
                <div style="flex: 1;">
                    <label>开始时间</label>
                    <input type="text" value="${edu.startDate || ''}" placeholder="2016-09" onchange="updateEducation(${index}, 'startDate', this.value)">
                </div>
                <div style="flex: 1;">
                    <label>结束时间</label>
                    <input type="text" value="${edu.endDate || ''}" placeholder="2020-06" onchange="updateEducation(${index}, 'endDate', this.value)">
                </div>
            </div>
        </div>
    `).join('');
    
    setupDragDrop(container, 'educations');
}

function addEducation() {
    const id = Date.now() + Math.random();
    resumeData.educations.push({ id, school: '', major: '', degree: '', startDate: '', endDate: '' });
    renderEducations();
    debounceUpdate();
}

function updateEducation(index, field, value) {
    resumeData.educations[index][field] = value;
    debounceUpdate();
}

function moveEducation(index, direction) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= resumeData.educations.length) return;
    [resumeData.educations[index], resumeData.educations[newIndex]] = 
    [resumeData.educations[newIndex], resumeData.educations[index]];
    renderEducations();
    debounceUpdate();
}

function deleteEducation(index) {
    resumeData.educations.splice(index, 1);
    renderEducations();
    debounceUpdate();
}

function renderProjects() {
    const container = document.getElementById('projectsList');
    container.innerHTML = resumeData.projects.map((proj, index) => `
        <div class="project-item" draggable="true" data-index="${index}" data-id="${proj.id}">
            <div class="item-header">
                <span class="drag-handle">☰ 项目经历 #${index + 1}</span>
                <div class="item-actions">
                    <button onclick="moveProject(${index}, -1)" ${index === 0 ? 'disabled' : ''}>↑</button>
                    <button onclick="moveProject(${index}, 1)" ${index === resumeData.projects.length - 1 ? 'disabled' : ''}>↓</button>
                    <button onclick="deleteProject(${index})" class="btn-danger">×</button>
                </div>
            </div>
            <div class="form-group">
                <label>项目名称</label>
                <input type="text" value="${proj.name || ''}" onchange="updateProject(${index}, 'name', this.value)">
            </div>
            <div class="form-group">
                <label>担任角色</label>
                <input type="text" value="${proj.role || ''}" onchange="updateProject(${index}, 'role', this.value)">
            </div>
            <div class="form-group">
                <label>项目时间</label>
                <input type="text" value="${proj.date || ''}" onchange="updateProject(${index}, 'date', this.value)">
            </div>
            <div class="form-group">
                <label>项目描述</label>
                <textarea rows="3" onchange="updateProject(${index}, 'description', this.value)">${proj.description || ''}</textarea>
            </div>
        </div>
    `).join('');
    
    setupDragDrop(container, 'projects');
}

function addProject() {
    const id = Date.now() + Math.random();
    resumeData.projects.push({ id, name: '', role: '', date: '', description: '' });
    renderProjects();
    debounceUpdate();
}

function updateProject(index, field, value) {
    resumeData.projects[index][field] = value;
    debounceUpdate();
}

function moveProject(index, direction) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= resumeData.projects.length) return;
    [resumeData.projects[index], resumeData.projects[newIndex]] = 
    [resumeData.projects[newIndex], resumeData.projects[index]];
    renderProjects();
    debounceUpdate();
}

function deleteProject(index) {
    resumeData.projects.splice(index, 1);
    renderProjects();
    debounceUpdate();
}

async function saveResume() {
    collectFormData();
    const name = resumeData.resumeName || resumeData.name || '未命名简历';
    
    if (!currentResumeId) {
        const response = await fetch('/api/resumes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, data: resumeData })
        });
        const result = await response.json();
        currentResumeId = result.id;
        await loadResumesList();
    } else {
        await fetch('/api/resumes/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: currentResumeId, name, data: resumeData })
        });
    }
    
    await loadVersions();
    alert('保存成功！');
}

async function loadResumesList() {
    const response = await fetch('/api/resumes');
    const resumes = await response.json();
    const selector = document.getElementById('resumeSelector');
    selector.innerHTML = '<option value="">-- 选择简历 --</option>';
    resumes.forEach(r => {
        const option = document.createElement('option');
        option.value = r.id;
        option.textContent = r.name;
        selector.appendChild(option);
    });
}

async function loadResume(id) {
    const response = await fetch(`/api/resumes/${id}`);
    const result = await response.json();
    currentResumeId = id;
    resumeData = result.data;
    fillForm();
    await loadVersions();
    updatePreview();
}

function fillForm() {
    document.getElementById('resumeName').value = resumeData.resumeName || '';
    document.getElementById('name').value = resumeData.name || '';
    document.getElementById('phone').value = resumeData.phone || '';
    document.getElementById('email').value = resumeData.email || '';
    document.getElementById('jobObjective').value = resumeData.jobObjective || '';
    document.getElementById('city').value = resumeData.city || '';
    document.getElementById('skills').value = resumeData.skills || '';
    document.getElementById('summary').value = resumeData.summary || '';
    
    resumeData.experiences.forEach(exp => { if (!exp.id) exp.id = Date.now() + Math.random(); });
    resumeData.educations.forEach(edu => { if (!edu.id) edu.id = Date.now() + Math.random(); });
    resumeData.projects.forEach(proj => { if (!proj.id) proj.id = Date.now() + Math.random(); });
    
    renderExperiences();
    renderEducations();
    renderProjects();
}

function newResume() {
    currentResumeId = null;
    resumeData = {
        name: '', phone: '', email: '', jobObjective: '', city: '',
        experiences: [], educations: [], skills: '', projects: [], summary: ''
    };
    fillForm();
    document.getElementById('versionsList').innerHTML = '<p class="text-muted">暂无版本记录，请先保存简历</p>';
    document.getElementById('resumeSelector').value = '';
    updatePreview();
}

async function loadVersions() {
    if (!currentResumeId) return;
    const response = await fetch(`/api/versions/${currentResumeId}`);
    const versions = await response.json();
    const container = document.getElementById('versionsList');
    if (versions.length === 0) {
        container.innerHTML = '<p class="text-muted">暂无版本记录</p>';
        return;
    }
    container.innerHTML = versions.map(v => `
        <div class="version-item">
            <div>
                <strong>版本 ${v.version_number}</strong>
                <div style="font-size: 12px; color: #888;">${v.created_at}</div>
            </div>
            <button class="btn btn-primary" onclick="rollbackVersion(${v.id})">回滚到此版本</button>
        </div>
    `).join('');
}

async function rollbackVersion(versionId) {
    const response = await fetch(`/api/version/${versionId}`);
    const result = await response.json();
    resumeData = result.data;
    fillForm();
    updatePreview();
    alert('已回滚到该版本，请记得保存！');
}

async function loadJobs() {
    const response = await fetch('/api/jobs');
    const jobs = await response.json();
    const container = document.getElementById('jobsList');
    container.innerHTML = jobs.map(j => `
        <div class="job-card">
            <h4>${j.title} @ ${j.company}</h4>
            ${j.url ? `<p>🔗 <a href="${j.url}" target="_blank">${j.url}</a></p>` : ''}
            <p>${j.jd ? j.jd.substring(0, 100) + '...' : '无描述'}</p>
            <button class="btn btn-danger btn-sm" onclick="deleteJob(${j.id})" style="margin-top: 10px;">删除</button>
        </div>
    `).join('');
}

async function addJob() {
    const title = document.getElementById('jobTitle').value;
    const company = document.getElementById('jobCompany').value;
    const url = document.getElementById('jobUrl').value;
    const jd = document.getElementById('jobJd').value;
    
    if (!title || !company) {
        alert('请填写职位名称和公司名称');
        return;
    }
    
    await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, company, url, jd })
    });
    
    document.getElementById('jobTitle').value = '';
    document.getElementById('jobCompany').value = '';
    document.getElementById('jobUrl').value = '';
    document.getElementById('jobJd').value = '';
    
    await loadJobs();
    await loadJobsForApps();
}

async function deleteJob(id) {
    await fetch(`/api/jobs/${id}`, { method: 'DELETE' });
    await loadJobs();
    await loadJobsForApps();
}

async function loadJobsForApps() {
    const response = await fetch('/api/jobs');
    const jobs = await response.json();
    const selector = document.getElementById('appJobSelect');
    selector.innerHTML = '<option value="">-- 选择职位 --</option>';
    jobs.forEach(j => {
        const option = document.createElement('option');
        option.value = j.id;
        option.textContent = `${j.title} @ ${j.company}`;
        selector.appendChild(option);
    });
}

async function loadApplications() {
    const response = await fetch('/api/applications');
    const apps = await response.json();
    const container = document.getElementById('appsList');
    container.innerHTML = apps.map(a => `
        <div class="app-card">
            <h4>${a.job_title} @ ${a.company}</h4>
            <p>📄 简历: ${a.resume_name} (版本 ${a.version})</p>
            <p>📊 状态: ${a.status}</p>
            <p>📅 投递时间: ${a.applied_at}</p>
            ${a.notes ? `<p>📝 备注: ${a.notes}</p>` : ''}
        </div>
    `).join('');
}

async function addApplication() {
    const jobId = document.getElementById('appJobSelect').value;
    const status = document.getElementById('appStatus').value;
    const notes = document.getElementById('appNotes').value;
    
    if (!jobId) {
        alert('请选择职位');
        return;
    }
    
    if (!currentResumeId) {
        alert('请先选择或创建简历');
        return;
    }
    
    await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            job_id: jobId, 
            resume_id: currentResumeId, 
            version_id: null, 
            status, 
            notes 
        })
    });
    
    document.getElementById('appNotes').value = '';
    await loadApplications();
}

function exportPDF() {
    window.print();
}

document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            this.classList.add('active');
            document.getElementById(this.dataset.tab + '-tab').classList.add('active');
        });
    });
    
    document.querySelectorAll('.template-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.template-option').forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            currentTemplate = this.dataset.template;
            updatePreview();
        });
    });
    
    const inputs = document.querySelectorAll('#personal-tab input, #skills-tab textarea, #summary-tab textarea');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            collectFormData();
            debounceUpdate();
        });
    });
    
    document.getElementById('addExperienceBtn').addEventListener('click', addExperience);
    document.getElementById('addEducationBtn').addEventListener('click', addEducation);
    document.getElementById('addProjectBtn').addEventListener('click', addProject);
    document.getElementById('saveBtn').addEventListener('click', saveResume);
    document.getElementById('newResumeBtn').addEventListener('click', newResume);
    document.getElementById('exportBtn').addEventListener('click', exportPDF);
    
    document.getElementById('jobsBtn').addEventListener('click', async function() {
        document.getElementById('jobsModal').classList.add('show');
        await loadJobs();
    });
    
    document.getElementById('appsBtn').addEventListener('click', async function() {
        document.getElementById('appsModal').classList.add('show');
        await loadJobsForApps();
        await loadApplications();
    });
    
    document.querySelectorAll('.close').forEach(close => {
        close.addEventListener('click', function() {
            this.closest('.modal').classList.remove('show');
        });
    });
    
    document.getElementById('addJobBtn').addEventListener('click', addJob);
    document.getElementById('addAppBtn').addEventListener('click', addApplication);
    
    document.getElementById('resumeSelector').addEventListener('change', function() {
        if (this.value) {
            loadResume(this.value);
        }
    });
    
    loadResumesList();
    updatePreview();
});
