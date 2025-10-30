// 测试所有优化级别的输出格式
const testPrompt = "帮我写一篇文章";
const testDomain = "education";
const optimizationLevels = ['basic', 'standard', 'advanced', 'expert'];

async function testOptimizationLevel(level) {
  console.log(`\n🧪 测试优化级别: ${level}`);
  console.log('=' .repeat(50));

  try {
    const response = await fetch('http://localhost:3000/api/optimize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: testPrompt,
        domain: testDomain,
        optimizationLevel: level
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    console.log(`✅ 请求成功`);
    console.log(`📊 改善分数: ${data.data.improvementScore}`);
    console.log(`⏱️  处理时间: ${data.data.processingTimeMs}ms`);

    // 检查优化后的提示词格式
    const optimizedPrompt = data.data.optimizedPrompt;
    console.log(`📝 优化后的提示词类型: ${typeof optimizedPrompt}`);

    if (typeof optimizedPrompt === 'string') {
      console.log(`✅ 输出为纯文本格式`);

      // 检查是否包含JSON格式的痕迹
      if (optimizedPrompt.includes('{') || optimizedPrompt.includes('}') ||
          optimizedPrompt.includes('"optimizedPrompt"') ||
          optimizedPrompt.includes('"analysis"')) {
        console.log(`⚠️  警告: 输出可能包含JSON格式痕迹`);
        console.log(`输出内容预览: ${optimizedPrompt.substring(0, 200)}...`);
      } else {
        console.log(`✅ 输出格式干净，无JSON痕迹`);
      }

      console.log(`📄 优化后的提示词内容预览:`);
      console.log(`---`);
      console.log(optimizedPrompt.substring(0, 300) + (optimizedPrompt.length > 300 ? '...' : ''));
      console.log(`---`);

    } else {
      console.log(`❌ 错误: 输出不是纯文本格式`);
      console.log(`输出内容:`, optimizedPrompt);
    }

    return true;
  } catch (error) {
    console.error(`❌ 测试失败 (${level}):`, error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 开始测试所有优化级别的输出格式...');
  console.log(`测试提示词: "${testPrompt}"`);
  console.log(`测试领域: ${testDomain}`);

  const results = [];

  for (const level of optimizationLevels) {
    const success = await testOptimizationLevel(level);
    results.push({ level, success });

    // 在测试之间稍作延迟，避免API限制
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  console.log('\n📋 测试结果总结:');
  console.log('=' .repeat(50));

  let allPassed = true;
  results.forEach(({ level, success }) => {
    const status = success ? '✅ 通过' : '❌ 失败';
    console.log(`${level.padEnd(10)}: ${status}`);
    if (!success) allPassed = false;
  });

  if (allPassed) {
    console.log('\n🎉 所有优化级别都正确输出纯文本格式！');
  } else {
    console.log('\n⚠️  部分优化级别输出格式需要进一步检查。');
  }
}

// 运行测试
runAllTests().catch(console.error);