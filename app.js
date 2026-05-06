// AI 简历优化器 - 应用逻辑

let uploadedFile = null;
let resumeText = '';

// 文件上传处理
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');

uploadArea.addEventListener('click', () => fileInput.click());

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

function handleFile(file) {
    uploadedFile = file;
    
    // 显示文件信息
    fileInfo.innerHTML = `
        <div class="file-info">
            <span class="icon">📄</span>
            <span class="name">${file.name}</span>
            <span class="size">${formatFileSize(file.size)}</span>
            <span class="remove" onclick="removeFile()">×</span>
        </div>
    `;
    fileInfo.style.display = 'flex';
    
    // 读取文件内容
    const reader = new FileReader();
    reader.onload = (e) => {
        resumeText = e.target.result;
        showToast('文件已上传成功', 'success');
    };
    reader.readAsText(file);
}

function removeFile() {
    uploadedFile = null;
    resumeText = '';
    fileInput.value = '';
    fileInfo.style.display = 'none';
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// 分析简历
async function analyzeResume() {
    const jdText = document.getElementById('jdInput').value.trim();
    
    if (!resumeText) {
        showToast('请先上传简历', 'error');
        return;
    }
    
    if (!jdText) {
        showToast('请粘贴 JD 描述', 'error');
        return;
    }
    
    // 显示加载状态
    document.getElementById('loading').classList.add('show');
    document.getElementById('results').classList.remove('show');
    document.getElementById('analyzeBtn').disabled = true;
    
    try {
        // 调用 AI API 进行分析
        const result = await analyzeWithAI(resumeText, jdText);
        
        // 显示结果
        displayResults(result);
    } catch (error) {
        showToast('分析失败: ' + error.message, 'error');
    } finally {
        document.getElementById('loading').classList.remove('show');
        document.getElementById('analyzeBtn').disabled = false;
    }
}

// 调用 AI API 分析简历
async function analyzeWithAI(resume, jd) {
    // 构建 AI 提示词
    const prompt = `你是一个专业的简历优化专家。请分析以下简历和 JD，返回 JSON 格式的结果。

简历内容：
${resume}

JD 描述：
${jd}

请分析并返回以下 JSON 格式的结果（不要包含 markdown 格式，只返回纯 JSON）：
{
    "matchScore": 0-100 的匹配度分数，
    "missingItems": ["缺失的关键技能或经验1", "缺失的关键技能或经验2"],
    "suggestions": [
        {
            "title": "建议标题",
            "description": "详细的建议描述"
        }
    ],
    "optimizedResume": "优化后的 ATS 友好版本简历全文"
}`;

    // 调用 AI API
    const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getApiKey()
        },
        body: JSON.stringify({
            model: 'qwen-turbo',
            input: {
                messages: [
                    {
                        role: 'system',
                        content: '你是一个专业的简历优化专家。请分析简历和 JD，返回严格的 JSON 格式结果。不要包含任何 markdown 格式或额外文本。'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            },
            parameters: {
                result_format: 'text'
            }
        })
    });

    if (!response.ok) {
        throw new Error('API 调用失败');
    }

    const data = await response.json();
    const output = data.output?.text || '';
    
    // 解析 JSON 结果
    return parseAIResponse(output);
}

// 获取 API Key（从 localStorage 或默认值）
function getApiKey() {
    let apiKey = localStorage.getItem('ai_resume_api_key');
    if (!apiKey) {
        // 默认 API Key
        apiKey = 'sk-107da05d5c194ff9b7ddc999b0db5a07';
        localStorage.setItem('ai_resume_api_key', apiKey);
    }
    return apiKey || '';
}

// 解析 AI 响应
function parseAIResponse(text) {
    try {
        // 尝试直接解析 JSON
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
    } catch (e) {
        console.error('JSON 解析失败:', e);
    }
    
    // 如果解析失败，返回默认结构
    return {
        matchScore: 60,
        missingItems: ['请检查 API 响应'],
        suggestions: [{ title: 'API 响应解析失败', description: '请检查 API Key 或联系技术支持' }],
        optimizedResume: resumeText
    };
}

// 显示分析结果
function displayResults(result) {
    const resultsDiv = document.getElementById('results');
    const scoreEl = document.getElementById('matchScore');
    const progressBar = document.getElementById('progressBar');
    const missingItems = document.getElementById('missingItems');
    const suggestions = document.getElementById('suggestions');
    const optimizedResume = document.getElementById('optimizedResume');
    
    // 显示匹配度分数
    scoreEl.textContent = result.matchScore + '%';
    progressBar.style.width = result.matchScore + '%';
    
    // 设置进度条颜色
    if (result.matchScore >= 80) {
        progressBar.style.background = 'linear-gradient(90deg, #10b981, #34d399)';
    } else if (result.matchScore >= 60) {
        progressBar.style.background = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
    } else {
        progressBar.style.background = 'linear-gradient(90deg, #ef4444, #f87171)';
    }
    
    // 显示缺失项
    missingItems.innerHTML = result.missingItems.map(item => `
        <li>
            <span class="icon">❌</span>
            <span class="content">${item}</span>
        </li>
    `).join('');
    
    // 显示优化建议
    suggestions.innerHTML = result.suggestions.map(s => `
        <li>
            <span class="icon">💡</span>
            <span class="content">
                <strong>${s.title}</strong>
                <p>${s.description}</p>
            </span>
        </li>
    `).join('');
    
    // 显示优化后的简历
    optimizedResume.value = result.optimizedResume;
    
    // 显示结果区域
    resultsDiv.classList.add('show');
    
    // 滚动到结果区域
    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 复制优化后的简历
function copyOptimizedResume() {
    const textarea = document.getElementById('optimizedResume');
    textarea.select();
    document.execCommand('copy');
    showToast('已复制优化后的简历', 'success');
}

// 显示 Toast 提示
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
