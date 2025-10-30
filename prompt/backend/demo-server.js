// 演示后端服务器 - 仅用于展示界面功能
// 不需要真实的API密钥

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors({
  origin: 'http://localhost:5173'
}));
app.use(express.json());

// 模拟优化结果
const generateMockResult = (prompt, domain, level) => {
  const techniques = {
    basic: ['澄清指令', '增加具体性'],
    standard: ['澄清指令', '增加具体性', '上下文增强', '结构化格式'],
    advanced: ['澄清指令', '增加具体性', '上下文增强', '结构化格式', '角色设定', '约束条件'],
    expert: ['澄清指令', '增加具体性', '上下文增强', '结构化格式', '角色设定', '约束条件', '分步引导', '示例驱动']
  };

  const improvement = {
    basic: 1.2,
    standard: 1.5,
    advanced: 2.0,
    expert: 2.5
  };

  return {
    requestId: 'demo-' + Math.random().toString(36).substr(2, 9),
    optimizedPrompt: `【优化后的提示词】\n\n原始提示词："${prompt}"\n\n优化版本：\n请${domain === 'creative' ? '创意地' : '详细地'}${prompt}。\n\n请确保：\n1. 回答清晰具体\n2. 提供相关细节\n3. 结构合理`,
    analysis: {
      overallScore: 0.85,
      clarityScore: 0.9,
      specificityScore: 0.8,
      contextScore: 0.85,
      actionabilityScore: 0.9,
      formatScore: 0.8,
      strengths: [
        '目标明确',
        '结构清晰',
        '易于理解'
      ],
      weaknesses: [
        '可以更具体',
        '缺少上下文信息'
      ],
      suggestions: [
        '添加具体示例',
        '明确输出格式',
        '增加背景信息'
      ]
    },
    variations: [
      {
        type: '详细版本',
        text: `请详细说明${prompt}，包括具体步骤、注意事项和最佳实践。`,
        pattern: '详细说明模式'
      },
      {
        type: '简洁版本',
        text: `请简洁地${prompt}，重点突出核心要点。`,
        pattern: '简洁高效模式'
      },
      {
        type: '角色扮演',
        text: `作为一名${domain}专家，请${prompt}。`,
        pattern: '角色设定模式'
      }
    ],
    techniquesUsed: techniques[level] || techniques.standard,
    improvementScore: improvement[level] || improvement.standard,
    processingTimeMs: Math.floor(Math.random() * 1000) + 500
  };
};

// 优化接口
app.post('/api/optimize', async (req, res) => {
  const { prompt, domain, optimizationLevel } = req.body;

  // 模拟处理延迟
  await new Promise(resolve => setTimeout(resolve, 1500));

  const result = generateMockResult(prompt, domain, optimizationLevel);

  res.json({
    success: true,
    data: result,
    timestamp: new Date().toISOString(),
    requestId: result.requestId
  });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '演示服务器运行正常' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 演示后端服务器启动成功！`);
  console.log(`📍 地址: http://localhost:${PORT}`);
  console.log(`💡 这是演示模式，不需要真实的API密钥`);
  console.log(`🎯 可以测试所有界面功能`);
});