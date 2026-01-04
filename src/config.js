import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  apiKeys: {
    anthropic: process.env.ANTHROPIC_API_KEY,
    google: process.env.GOOGLE_API_KEY,
    perplexity: process.env.PERPLEXITY_API_KEY
  },
  models: {
    claude: 'claude-3-5-haiku-20241022',  // Claude Haiku 4.5 enabled
    gemini: 'gemini-2.5-flash',  // Working model confirmed
    perplexity: 'llama-3.1-sonar-large-128k-online'
  },
  timeouts: {
    default: 30000,  // 30 seconds
    perplexity: 45000  // 45 seconds for online search
  }
};

// Validate required API keys
export function validateConfig() {
  const missing = [];
  
  if (!config.apiKeys.anthropic) missing.push('ANTHROPIC_API_KEY');
  if (!config.apiKeys.google) missing.push('GOOGLE_API_KEY');
  if (!config.apiKeys.perplexity) missing.push('PERPLEXITY_API_KEY');
  
  if (missing.length > 0) {
    console.warn(`⚠️  Missing API keys: ${missing.join(', ')}`);
    console.warn('⚠️  Some providers will be disabled. Copy .env.example to .env and add your keys.');
  }
  
  return missing.length === 0;
}
