import { ClaudeService } from './services/claudeService.js';
import { GeminiService } from './services/geminiService.js';
import { PerplexityService } from './services/perplexityService.js';

/**
 * LLM Orchestrator - Manages all LLM providers and executes prompts
 */
export class LLMOrchestrator {
  constructor() {
    this.providers = {
      claude: new ClaudeService(),
      gemini: new GeminiService(),
      perplexity: new PerplexityService()
    };
  }

  /**
   * Execute prompt across all enabled providers in parallel
   */
  async executePrompt(prompt) {
    console.log('\nExecuting prompt across all LLM providers...\n');

    const results = await Promise.allSettled([
      this.executeWithProvider('claude', prompt),
      this.executeWithProvider('gemini', prompt),
      this.executeWithProvider('perplexity', prompt)
    ]);

    return {
      prompt,
      results: results.map((result, index) => {
        const providerName = ['claude', 'gemini', 'perplexity'][index];
        
        if (result.status === 'fulfilled') {
          return result.value;
        } else {
          return {
            provider: providerName,
            success: false,
            error: result.reason.message,
            timestamp: new Date().toISOString()
          };
        }
      }),
      executedAt: new Date().toISOString()
    };
  }

  async executeWithProvider(providerName, prompt) {
    const provider = this.providers[providerName];
    
    if (!provider || !provider.enabled) {
      return {
        provider: providerName,
        success: false,
        error: 'Provider not configured or disabled',
        timestamp: new Date().toISOString()
      };
    }

    console.log(`⏳ Calling ${providerName}...`);
    const result = await provider.generateResponse(prompt);
    
    if (result.success) {
      console.log(`${result.provider} completed in ${result.latency}ms`);
    } else {
      console.log(`${result.provider} failed: ${result.error}`);
    }

    return result;
  }

  /**
   * Get comparison summary of all results
   */
  getComparisonSummary(executionResult) {
    const successful = executionResult.results.filter(r => r.success);
    const failed = executionResult.results.filter(r => !r.success);

    if (successful.length === 0) {
      return {
        summary: 'All providers failed',
        successful: 0,
        failed: failed.length,
        errors: failed.map(f => ({ provider: f.provider, error: f.error }))
      };
    }

    // Sort by latency
    const sortedBySpeed = [...successful].sort((a, b) => a.latency - b.latency);
    
    // Calculate total costs
    const costs = successful.map(r => ({
      provider: r.provider,
      cost: r.cost?.total || 0
    }));

    return {
      summary: `${successful.length}/${executionResult.results.length} providers responded successfully`,
      successful: successful.length,
      failed: failed.length,
      performance: {
        fastest: {
          provider: sortedBySpeed[0].provider,
          latency: sortedBySpeed[0].latency
        },
        slowest: {
          provider: sortedBySpeed[sortedBySpeed.length - 1].provider,
          latency: sortedBySpeed[sortedBySpeed.length - 1].latency
        }
      },
      costs: costs.sort((a, b) => a.cost - b.cost),
      recommendations: this.generateRecommendations(successful)
    };
  }

  generateRecommendations(results) {
    if (results.length === 0) return [];

    const recommendations = [];

    // Find fastest
    const fastest = results.reduce((prev, curr) => 
      curr.latency < prev.latency ? curr : prev
    );
    recommendations.push(`💨 Fastest: ${fastest.provider} (${fastest.latency}ms)`);

    // Find cheapest
    const cheapest = results.reduce((prev, curr) => 
      (curr.cost?.total || Infinity) < (prev.cost?.total || Infinity) ? curr : prev
    );
    recommendations.push(`💰 Most cost-effective: ${cheapest.provider} ($${cheapest.cost?.total.toFixed(6)})`);

    // Quality assessment (based on response length as proxy)
    const longest = results.reduce((prev, curr) => 
      (curr.response?.length || 0) > (prev.response?.length || 0) ? curr : prev
    );
    recommendations.push(`Most detailed: ${longest.provider} (${longest.response?.length || 0} chars)`);

    return recommendations;
  }
}
