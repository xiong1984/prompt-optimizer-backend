# 🚀 AI Prompt Optimizer Backend

基于DeepSeek API和Supabase的智能提示词优化服务。

## 📋 功能特性

- ✅ **AI提示词优化** - 使用DeepSeek大模型进行智能优化
- ✅ **多种优化级别** - basic, standard, advanced, expert四个级别
- ✅ **角色化变体** - 自动生成学术研究者、实践专家、教育导师等不同风格的变体
- ✅ **数据分析** - 全面的优化分析和评分系统
- ✅ **数据库存储** - 使用Supabase保存所有请求和分析结果
- ✅ **Serverless部署** - 支持Vercel无服务器部署

## 🌐 部署方式

### Vercel Serverless Functions（推荐）

1. **连接GitHub仓库**
   ```bash
   # 已创建仓库: https://github.com/xiong1984/prompt-optimizer-backend
   ```

2. **部署到Vercel**
   - 访问 [vercel.com](https://vercel.com)
   - 连接GitHub账号
   - 选择 `prompt-optimizer-backend` 仓库
   - 配置环境变量

3. **配置环境变量**
   ```bash
   # Supabase Configuration
   SUPABASE_URL=https://mwpgqfnnxotvcfzdqhcj.supabase.co
   SUPABASE_ANON_KEY=your_supabase_anon_key

   # DeepSeek API Configuration
   DEEPSEEK_API_KEY=your_deepseek_api_key
   DEEPSEEK_MAX_TOKENS=4000
   DEEPSEEK_TEMPERATURE=0.7
   ```

## 📡 API端点

### 主优化接口
```
POST /api/optimize
Content-Type: application/json

{
  "prompt": "帮我写一篇文章",
  "domain": "education",
  "optimizationLevel": "standard"
}
```

### 健康检查
```
GET /api/health
```

## 🔧 本地开发

1. **安装依赖**
   ```bash
   npm install
   ```

2. **配置环境变量**
   ```bash
   cp .env.example .env.local
   # 编辑 .env.local 填入真实的API密钥
   ```

3. **启动开发服务器**
   ```bash
   npm run dev
   ```

## 🛡️ 安全措施

- ✅ 所有API密钥使用环境变量存储
- ✅ GitHub仓库已配置.gitignore防止敏感文件泄露
- ✅ 实施CORS安全策略
- ✅ 输入验证和错误处理

## 📊 数据库结构

项目使用Supabase数据库，包含以下表：

- `optimization_requests` - 优化请求记录
- `optimization_analyses` - 分析结果
- `optimization_variations` - 提示词变体
- `api_logs` - API调用日志

## 🚀 快速开始

1. **克隆项目**
   ```bash
   git clone https://github.com/xiong1984/prompt-optimizer-backend.git
   cd prompt-optimizer-backend
   ```

2. **设置环境变量**
   ```bash
   cp .env.example .env.local
   ```

3. **本地测试**
   ```bash
   node simple-server.js
   ```

4. **部署到Vercel**
   ```bash
   # 推送到GitHub后自动部署
   git push origin main
   ```

## 📞 技术支持

- 📖 [部署指南](./DEPLOYMENT_GUIDE.md)
- 🐛 [GitHub Issues](https://github.com/xiong1984/prompt-optimizer-backend/issues)
- 💬 [项目讨论](https://github.com/xiong1984/prompt-optimizer-backend/discussions)

## 📄 许可证

MIT License