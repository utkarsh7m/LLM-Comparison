import axios from 'axios';
import { config } from '../config.js';

/**
 * Perplexity Service
 * Online model with real-time information and citation capability
 */
export class PerplexityService {
  constructor() {
    if (!config.apiKeys.perplexity) {
      console.warn('⚠️  Perplexity API key not configured');
      this.client = null;
      return;
    }
    
    this.apiKey = config.apiKeys.perplexity;
    this.model = config.models.perplexity;
    this.baseUrl = 'https://api.perplexity.ai/chat/completions';
    this.enabled = true;
  }

  async generateResponse(prompt, timeout = config.timeouts.perplexity) {
    if (!this.apiKey) {
      throw new Error('Perplexity API not configured');
    }

    const startTime = Date.now();

    try {
      const response = await axios.post(
        this.baseUrl,
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant for early-stage entrepreneurs. Provide practical, actionable business advice.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 1024,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout
        }
      );

      const latency = Date.now() - startTime;
      const text = response.data.choices[0].message.content;
      const usage = response.data.usage;

      return {
        provider: 'Perplexity',
        model: this.model,
        response: text,
        latency,
        tokens: {
          input: usage.prompt_tokens,
          output: usage.completion_tokens
        },
        cost: this.calculateCost(usage),
        success: true,
        timestamp: new Date().toISOString(),
        citations: response.data.citations || []
      };

    } catch (error) {
      const latency = Date.now() - startTime;
      
      return {
        provider: 'Perplexity',
        model: this.model,
        response: null,
        error: error.response?.data?.error?.message || error.message,
        latency,
        success: false,
        timestamp: new Date().toISOString()
      };
    }
  }

  calculateCost(usage) {
    // Perplexity Sonar pricing: $1/M input, $1/M output for online models
    const inputCost = (usage.prompt_tokens / 1_000_000) * 1.0;
    const outputCost = (usage.completion_tokens / 1_000_000) * 1.0;
    
    return {
      total: inputCost + outputCost,
      input: inputCost,
      output: outputCost,
      currency: 'USD'
    };
  }
}
