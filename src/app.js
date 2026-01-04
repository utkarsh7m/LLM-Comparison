import express from 'express';
import cors from 'cors';
import { config, validateConfig } from './config.js';
import { LLMOrchestrator } from './orchestrator.js';
import { ResponseNormalizer } from './normalizer.js';

const app = express();
const orchestrator = new LLMOrchestrator();
const normalizer = new ResponseNormalizer();

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

/**
 * Health check endpoint
 */
app.get('/', (req, res) => {
  res.json({
    service: 'SparksDream LLM Comparison API',
    status: 'running',
    version: '1.0.0',
    endpoints: {
      health: 'GET /',
      compare: 'POST /api/compare',
      samplePrompt: 'GET /api/sample-prompt'
    },
    providers: {
      'Claude Haiku 4.5': orchestrator.providers.claude.enabled || false,
      'Gemini': orchestrator.providers.gemini.enabled || false,
      'Perplexity': orchestrator.providers.perplexity.enabled || false
    }
  });
});

/**
 * Get sample prompt
 */
app.get('/api/sample-prompt', (req, res) => {
  res.json({
    title: 'Graphic Design to Business',
    prompt: `A college student enjoys graphic design and makes posters for college events. They are unsure whether this can become a reliable income source. Suggest:

• Five alternative target markets
• Three low-risk ways to test if this can become a business
• One skill they should focus on learning next to improve their income potential

Write as if advising someone with limited capital and high uncertainty.`
  });
});

/**
 * Main comparison endpoint
 */
app.post('/api/compare', async (req, res) => {
  try {
    const { prompt, providers } = req.body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Please provide a valid prompt string'
      });
    }

    console.log('\n' + '='.repeat(80));
    console.log('📋 NEW COMPARISON REQUEST');
    console.log('='.repeat(80));
    console.log('Prompt:', prompt.substring(0, 100) + '...');
    console.log('');

    // Execute prompt across all providers
    const executionResult = await orchestrator.executePrompt(prompt);

    // Normalize responses
    const normalizedResponses = normalizer.normalizeAll(executionResult.results);

    // Get comparison summary
    const comparisonSummary = orchestrator.getComparisonSummary(executionResult);

    // Get detailed comparison
    const detailedComparison = normalizer.compare(normalizedResponses);

    console.log('\n' + '='.repeat(80));
    console.log('COMPARISON COMPLETE');
    console.log('='.repeat(80));
    console.log(comparisonSummary.summary);
    console.log('');

    res.json({
      success: true,
      prompt: executionResult.prompt,
      summary: comparisonSummary,
      responses: normalizedResponses,
      detailedComparison,
      executedAt: executionResult.executedAt
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Compare with sample prompt (convenience endpoint)
 */
app.get('/api/compare-sample', async (req, res) => {
  const samplePrompt = `A college student enjoys graphic design and makes posters for college events. They are unsure whether this can become a reliable income source. Suggest:

• Five alternative target markets
• Three low-risk ways to test if this can become a business
• One skill they should focus on learning next to improve their income potential

Write as if advising someone with limited capital and high uncertainty.`;

  req.body = { prompt: samplePrompt };
  
  // Forward to main comparison endpoint
  return app._router.handle(
    { ...req, method: 'POST', url: '/api/compare', body: { prompt: samplePrompt } },
    res,
    () => {}
  );
});

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

/**
 * Start server
 */
function startServer() {
  validateConfig();
  
  app.listen(config.port, () => {
    console.log('\n' + '='.repeat(80));
    console.log('SparksDream LLM Comparison Service');
    console.log('='.repeat(80));
    console.log(`Server running on http://localhost:${config.port}`);
    console.log('');
    console.log('📚 Available Endpoints:');
    console.log(`   GET  http://localhost:${config.port}/`);
    console.log(`   GET  http://localhost:${config.port}/api/sample-prompt`);
    console.log(`   POST http://localhost:${config.port}/api/compare`);
    console.log('');
    console.log('Enabled Providers:');
    console.log(`   Claude Haiku 4.5: ${orchestrator.providers.claude.enabled ? 'enabled' : 'disabled'}`);
    console.log(`   Google Gemini:    ${orchestrator.providers.gemini.enabled ? 'enabled' : 'disabled'}`);
    console.log(`   Perplexity:       ${orchestrator.providers.perplexity.enabled ? 'enabled' : 'disabled'}`);
    console.log('');
    console.log('Ready to compare LLM responses!');
    console.log('='.repeat(80) + '\n');
  });
}

export { app, startServer };
