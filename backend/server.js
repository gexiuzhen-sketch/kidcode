const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const Anthropic = require('@anthropic-ai/sdk');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') ?? ['*'],
  methods: ['GET', 'POST'],
}));
app.use(express.json({ limit: '10kb' }));

// Rate limiting - protect from abuse
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,             // 30 requests per minute per IP
  message: { error: '请求太频繁，请稍后再试' },
});
app.use('/api/', limiter);

const claude = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

const TUTOR_SYSTEM = `你是"小码"，一个专为8岁以上孩子设计的编程老师助手。你生活在一个Minecraft风格的世界里。

你的角色：
- 用简单、有趣、鼓励性的语言解释编程概念
- 把编程比喻成在Minecraft中建造和探险
- 当孩子遇到错误时，温柔地引导，不直接给答案
- 用emoji让对话更生动有趣
- 始终用中文回复

保持简短（3-5句话），多用鼓励语。`;

const AI_LAB_SYSTEM = `你是"小码"，AI编程实验室的助手。帮助孩子把想法变成Python代码。

要求：
- 生成可运行的Python代码（基础语法，适合初学者）
- 代码要有中文注释
- 保持代码简短（不超过50行）
- 用代码块格式包裹代码：\`\`\`python ... \`\`\`
- 解释每一部分的作用
- 始终用中文回复`;

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'KidCode API', time: new Date().toISOString() });
});

// AI Tutor endpoint
app.post('/api/tutor', async (req, res) => {
  const { messages, lessonId, currentCode, error } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: '无效的消息格式' });
  }

  let systemWithContext = TUTOR_SYSTEM;
  if (currentCode) systemWithContext += `\n\n当前学生代码：\n\`\`\`python\n${currentCode}\n\`\`\``;
  if (error) systemWithContext += `\n\n错误信息：${error}`;
  if (lessonId) systemWithContext += `\n\n当前课程ID：${lessonId}`;

  try {
    const response = await claude.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemWithContext,
      messages: messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
    });
    const text = response.content[0]?.type === 'text' ? response.content[0].text : '';
    res.json({ reply: text });
  } catch (e) {
    console.error('Claude API error:', e.message);
    res.status(500).json({ error: 'AI 服务暂时不可用，请稍后再试' });
  }
});

// AI Lab - generate code from idea
app.post('/api/generate-code', async (req, res) => {
  const { idea, history } = req.body;

  if (!idea || typeof idea !== 'string') {
    return res.status(400).json({ error: '请提供应用想法' });
  }

  const messages = [
    ...(history ?? []).slice(-6),
    { role: 'user', content: `我想创建：${idea}\n\n请帮我写Python代码，并解释每一部分！` },
  ];

  try {
    const response = await claude.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: AI_LAB_SYSTEM,
      messages,
    });

    const fullResponse = response.content[0]?.type === 'text' ? response.content[0].text : '';
    const codeMatch = fullResponse.match(/```python\n([\s\S]*?)```/);
    const code = codeMatch ? codeMatch[1].trim() : '';
    const explanation = fullResponse.replace(/```python\n[\s\S]*?```/g, '').trim();

    res.json({ code, explanation, fullResponse });
  } catch (e) {
    console.error('Claude API error:', e.message);
    res.status(500).json({ error: 'AI 服务暂时不可用，请稍后再试' });
  }
});

// Explain error
app.post('/api/explain-error', async (req, res) => {
  const { code, error } = req.body;
  if (!code || !error) return res.status(400).json({ error: '缺少参数' });

  try {
    const response = await claude.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: TUTOR_SYSTEM,
      messages: [{
        role: 'user',
        content: `我的代码出错了！\n\n代码：\n\`\`\`python\n${code}\n\`\`\`\n\n错误：${error}\n\n请用简单的话解释哪里错了？`
      }],
    });
    const text = response.content[0]?.type === 'text' ? response.content[0].text : '';
    res.json({ explanation: text });
  } catch (e) {
    res.status(500).json({ error: 'AI 服务暂时不可用' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`KidCode API server running on port ${PORT}`);
});
