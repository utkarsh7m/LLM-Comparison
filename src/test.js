import { LLMOrchestrator } from './orchestrator.js';
import { ResponseNormalizer } from './normalizer.js';

/**
 * Simple test script to verify the setup
 * Run: node src/test.js
 */

const samplePrompt = `A college student enjoys graphic design and makes posters for college events. They are unsure whether this can become a reliable income source. Suggest:

• Five alternative target markets
• Three low-risk ways to test if this can become a business
• One skill they should focus on learning next to improve their income potential

Write as if advising someone with limited capital and high uncertainty.`;

async function runTest() {
  console.log('🧪 Testing LLM Comparison Service\n');
  console.log('=' .repeat(80));
  
  const orchestrator = new LLMOrchestrator();
  const normalizer = new ResponseNormalizer();

  // Allow custom prompt from command line
  const customPrompt = process.argv[2];
  const prompt = customPrompt || samplePrompt;

  console.log('\n📋 Prompt:');
  console.log(prompt.substring(0, 200) + (prompt.length > 200 ? '...' : '') + '\n');

  console.log('Executing across all providers...\n');

  try {
    const result = await orchestrator.executePrompt(prompt);
    
    console.log('\n' + '='.repeat(80));
    console.log('RESULTS');
    console.log('='.repeat(80) + '\n');

    const normalized = normalizer.normalizeAll(result.results);
    const comparison = normalizer.compare(normalized);
    const summary = orchestrator.getComparisonSummary(result);

    console.log('Summary:', summary.summary);

    if (summary.performance) {
      console.log('\n📈 Performance:');
      console.log('   Fastest:', summary.performance.fastest.provider, 
                  `(${summary.performance.fastest.latency}ms)`);
      console.log('   Slowest:', summary.performance.slowest.provider,
                  `(${summary.performance.slowest.latency}ms)`);
    }

    if (summary.costs && summary.costs.length > 0) {
      console.log('\n💰 Costs:');
      summary.costs.forEach(c => {
        console.log(`   ${c.provider}: $${c.cost.toFixed(6)}`);
      });
    }

    if (summary.recommendations && summary.recommendations.length > 0) {
      console.log('\nRecommendations:');
      summary.recommendations.forEach(r => console.log(`   ${r}`));
    }

    if (summary.errors && summary.errors.length > 0) {
      console.log('\n⚠️  Errors:');
      summary.errors.forEach(e => {
        console.log(`   ${e.provider}: ${e.error}`);
      });
    }

    // Show actual AI responses
    console.log('\n' + '='.repeat(80));
    console.log('AI RESPONSES');
    console.log('='.repeat(80));
    
    result.results.forEach(res => {
      console.log(`\n━━━ ${res.provider} ━━━`);
      if (res.success) {
        console.log(res.response);
      } else {
        console.log(`${res.error}`);
      }
    });

    console.log('\n' + '='.repeat(80));
    console.log('Test completed successfully!');
    console.log('='.repeat(80) + '\n');

  } catch (error) {
    console.error('\nTest failed:', error.message);
    console.error(error);
  }
}

runTest();
