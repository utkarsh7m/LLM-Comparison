import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config.js';

/**
 * Google Gemini Service
 * Free tier available, good for multimodal and longer context
 */
export class GeminiService {
  constructor() {
    if (!config.apiKeys.google) {
      console.warn('⚠️  Gemini API key not configured');
      this.client = null;
      return;
    }
    
    this.client = new GoogleGenerativeAI(config.apiKeys.google);
    this.model = config.models.gemini;
    this.enabled = true;
  }

  async generateResponse(prompt, timeout = config.timeouts.default) {
    if (!this.client) {
      throw new Error('Gemini API not configured');
    }

    const startTime = Date.now();

    try {
      const model = this.client.getGenerativeModel({ model: this.model });
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), timeout)
      );

      const result = await Promise.race([
        model.generateContent(prompt),
        timeoutPromise
      ]);

      const latency = Date.now() - startTime;
      const text = result.response.text();

      return {
        provider: 'Google Gemini',
        model: this.model,
        response: text,
        latency,
        tokens: {
          input: result.response.usageMetadata?.promptTokenCount || 0,
          output: result.response.usageMetadata?.candidatesTokenCount || 0
        },
        cost: this.calculateCost(result.response.usageMetadata),
        success: true,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      const latency = Date.now() - startTime;
      
      return {
        provider: 'Google Gemini',
        model: this.model,
        response: null,
        error: error.message,
        latency,
        success: false,
        timestamp: new Date().toISOString()
      };
    }
  }

  calculateCost(metadata) {
    if (!metadata) return { total: 0, note: 'Free tier or no metadata' };
    
    // Gemini 2.0 Flash pricing: Free for limited usage, then $0.075/M input, $0.30/M output
    const inputCost = (metadata.promptTokenCount / 1_000_000) * 0.075;
    const outputCost = (metadata.candidatesTokenCount / 1_000_000) * 0.30;
    
    return {
      total: inputCost + outputCost,
      input: inputCost,
      output: outputCost,
      currency: 'USD',
      note: 'Free tier may apply'
    };
  }
}
