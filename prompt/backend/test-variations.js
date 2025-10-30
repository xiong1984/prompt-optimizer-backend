// 测试variations是否正确恢复
async function testVariations() {
  console.log('🧪 测试variations是否正确恢复...');
  console.log('=' .repeat(50));

  try {
    const response = await fetch('http://localhost:3000/api/optimize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: '帮我写一篇文章',
        domain: 'education',
        optimizationLevel: 'standard'
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    console.log('✅ 请求成功');
    console.log(`📊 改善分数: ${data.data.improvementScore}`);
    console.log(`⏱️  处理时间: ${data.data.processingTimeMs}ms`);

    // 检查variations
    const variations = data.data.variations;
    console.log(`\n📝 Variations 数量: ${variations.length}`);

    if (variations && variations.length > 0) {
      console.log('✅ Variations 已恢复');

      variations.forEach((variation, index) => {
        console.log(`\n--- Variation ${index + 1} ---`);
        console.log(`类型: ${variation.type || variation.variation_type || '未知'}`);
        console.log(`内容: ${variation.text || variation.variation_text || '无内容'}`);
        if (variation.pattern || variation.pattern_used) {
          console.log(`模式: ${variation.pattern || variation.pattern_used}`);
        }
      });
    } else {
      console.log('❌ Variations 为空或未找到');
    }

    // 检查优化后的提示词
    console.log(`\n📄 优化后的提示词 (result标签内容):`);
    console.log('---');
    console.log(data.data.optimizedPrompt);
    console.log('---');

    return true;
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    return false;
  }
}

// 运行测试
testVariations().catch(console.error);