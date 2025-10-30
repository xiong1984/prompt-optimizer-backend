# 🚀 部署指南：API密钥安全处理

## 📋 目录
- [GitHub仓库安全处理](#github仓库安全处理)
- [Vercel部署方案](#vercel部署方案)
- [生产环境API密钥管理](#生产环境api密钥管理)
- [安全最佳实践](#安全最佳实践)

---

## 🔒 GitHub仓库安全处理

### 1. 环境变量安全化

#### ✅ 已完成的安全措施：
- ✅ 创建了 `.gitignore` 文件，排除所有敏感文件
- ✅ 创建了 `.env.example` 模板文件
- ✅ 从代码中移除了硬编码的API密钥

#### 🔧 立即执行步骤：

```bash
# 1. 确保敏感文件不被Git跟踪
git status
git rm --cached .env.local
git rm --cached .env.demo

# 2. 添加 .gitignore 到版本控制
git add .gitignore
git add .env.example

# 3. 创建安全的本地环境文件
cp .env.example .env.local
# 编辑 .env.local，填入真实的API密钥
```

### 2. API密钥清理

从 `simple-server.js` 中移除了硬编码的API密钥，现在使用环境变量：

```javascript
// ✅ 安全的配置方式
const config = {
  SUPABASE_URL: process.env.SUPABASE_URL || '',
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || '',
  DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY || '',
  DEEPSEEK_API_URL: 'https://api.deepseek.com/v1/chat/completions'
};
```

---

## 🌐 Vercel部署方案

### 方案一：Serverless Functions（推荐）

由于您的项目是Node.js后端，有以下部署选项：

#### 1. Vercel Serverless Functions
```bash
# 1. 创建 vercel.json
# 2. 将API转换为serverless函数
# 3. 在Vercel环境变量中设置API密钥
```

#### 2. Railway/Render（后端部署）
```bash
# 1. 推送代码到GitHub
# 2. 在Railway/Render中连接GitHub仓库
# 3. 在环境变量中设置API密钥
```

#### 3. Supabase Edge Functions
```bash
# 1. 使用Supabase的Edge Functions
# 2. 部署API函数
# 3. 在项目设置中配置环境变量
```

### 🔧 Vercel环境变量配置

在Vercel部署时，需要在项目设置中添加以下环境变量：

```bash
# Supabase Configuration
SUPABASE_URL=https://mwpgqfnnxotvcfzdqhcj.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# DeepSeek API Configuration
DEEPSEEK_API_KEY=sk-94ef10e4baa847c8ba41a04ae14a3f14
DEEPSEEK_MAX_TOKENS=4000
DEEPSEEK_TEMPERATURE=0.7

# Security
JWT_SECRET=your-secure-jwt-secret-32-chars-minimum
```

---

## 🔑 生产环境API密钥管理

### 1. API密钥轮换策略

```bash
# 定期轮换API密钥
# - 每30-90天更换一次
# - 使用不同的密钥用于不同环境
# - 监控API使用情况
```

### 2. 访问控制

```javascript
// ✅ 添加API密钥验证
if (!config.DEEPSEEK_API_KEY) {
  console.error('❌ DeepSeek API密钥未配置');
  process.exit(1);
}

if (!config.SUPABASE_URL) {
  console.error('❌ Supabase URL未配置');
  process.exit(1);
}
```

### 3. 请求限制

```javascript
// ✅ 添加速率限制
const rateLimit = require('express-rate-limit');

app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 每个IP最多100个请求
}));
```

---

## 🛡️ 安全最佳实践

### 1. 永不提交的文件
```
.env.local
.env.production
.env.development
.env.test
*.key
*.pem
*.p12
node_modules/
```

### 2. 代码审查清单
- [ ] 确保没有硬编码的API密钥
- [ ] 验证环境变量使用
- [ ] 检查敏感信息泄露
- [ ] 实施适当的错误处理

### 3. 监控和日志
```javascript
// ✅ 安全日志记录
logger.info('API调用', {
  timestamp: new Date().toISOString(),
  ip: req.ip,
  userAgent: req.get('User-Agent')
});
```

### 4. CORS配置
```javascript
// ✅ 严格的CORS配置
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

## 📝 部署检查清单

### GitHub仓库
- [ ] 移除所有硬编码的API密钥
- [ ] 添加 `.gitignore` 文件
- [ ] 创建 `.env.example` 模板
- [ ] 验证环境变量配置

### 部署环境
- [ ] 配置生产环境变量
- [ ] 设置适当的速率限制
- [ ] 启用HTTPS
- [ ] 配置监控和日志

### 安全验证
- [ ] 测试API密钥不在前端代码中暴露
- [ ] 验证敏感文件不在版本控制中
- [ ] 确认CORS配置正确
- [ ] 测试错误处理不会泄露信息

---

## 🚨 紧急处理

如果发现API密钥已提交到GitHub：

1. **立即撤销API密钥**
   ```bash
   # DeepSeek: 重新生成API密钥
   # Supabase: 重新生成服务角色密钥
   ```

2. **清理Git历史**
   ```bash
   # 使用BFG重写历史（谨慎使用）
   git filter-branch --force --index-filter 'git rm --cached --ignore-unmatch YOUR_API_KEY_FILE'
   ```

3. **重新部署**
   ```bash
   # 使用新的API密钥重新部署
   # 测试所有功能正常工作
   ```

---

## 📞 技术支持

如果您在部署过程中遇到问题：

1. **环境变量配置问题**
   - 检查 `.env.local` 文件格式
   - 验证变量名称拼写
   - 确认值格式正确

2. **API连接问题**
   - 验证API密钥有效性
   - 检查网络连接
   - 查看服务状态

3. **CORS错误**
   - 检查域名配置
   - 验证请求头设置
   - 确认预检请求处理

---

## 📚 参考资源

- [Vercel环境变量文档](https://vercel.com/docs/concepts/projects/environment-variables)
- [Supabase安全最佳实践](https://supabase.com/docs/guides/security)
- [DeepSeek API文档](https://platform.deepseek.com/)
- [Express.js安全指南](https://expressjs.com/en/advanced/security.html)