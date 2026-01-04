import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';

/**
 * Claude Haiku 4.5 Service
 * Fast, efficient model for structured business advice
 */
export class ClaudeService {
  constructor() {
    if (!config.apiKeys.anthropic) {
      console.warn('⚠️  Claude API key not configured');
      this.client = null;
      return;
    }
    
    this.client = new Anthropic({
      apiKey: config.apiKeys.anthropic
    });
    this.model = config.models.claude;
    this.enabled = true;
  }

  async generateResponse(prompt, timeout = config.timeouts.default) {
    if (!this.client) {
      throw new Error('Claude API not configured');
    }

    const startTime = Date.now();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: prompt
        }]
      }, {
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      
      const latency = Date.now() - startTime;
      const text = response.content[0].text;

      return {
        provider: 'Claude Haiku 4.5',
        model: this.model,
        response: text,
        latency,
        tokens: {
          input: response.usage.input_tokens,
          output: response.usage.output_tokens
        },
        cost: this.calculateCost(response.usage),
        success: true,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      const latency = Date.now() - startTime;
      
      return {
        provider: 'Claude Haiku 4.5',
        model: this.model,
        response: null,
        error: error.message,
        latency,
        success: false,
        timestamp: new Date().toISOString()
      };
    }
  }

  calculateCost(usage) {
    // Claude Haiku 4.5 pricing: $0.25/M input, $1.25/M output tokens
    const inputCost = (usage.input_tokens / 1_000_000) * 0.25;
    const outputCost = (usage.output_tokens / 1_000_000) * 1.25;
    return {
      total: inputCost + outputCost,
      input: inputCost,
      output: outputCost,
      currency: 'USD'
    };
  }
}
