# SparksDream LLM Comparison Backend

A backend service that compares different LLM providers (Claude, Gemini, Perplexity) for helping entrepreneurs turn hobby ideas into business opportunities.

## What This Does

SparksDream helps young people figure out if their hobbies can become businesses. This backend tests which AI model gives the best advice for that specific use case.

The system:
- Sends the same prompt to multiple LLMs
- Compares their responses on clarity, completeness, and usefulness
- Tracks performance (speed, cost, quality)
- Handles failures gracefully

## Development Notes

**Time spent:** About 3 hours over Jan 3-4, 2026

**What worked:**
- Gemini's free tier is solid and worked reliably
- Error handling saved me when Claude needed credits
- Parallel execution using `Promise.allSettled()` was key

**Challenges:**
- Claude API requires payment (skipped it for this prototype)
- Gemini model naming was confusing (tried `gemini-pro`, `gemini-1.5-flash`, finally worked with `gemini-2.5-flash`)
- First API call timed out, but retry worked fine

**Current status:** Working with 1/3 providers (Gemini). Shows good error handling since the system continues even when providers fail.

## Quick Start

### Prerequisites
- Node.js 18+
- At least one API key (Gemini is free and recommended)

### Setup

1. Install dependencies:
```bash
npm install
```

2. Copy the environment template:
```bash
# Linux/Mac/Git Bash:
cp .env.example .env

# Windows PowerShell:
Copy-Item .env.example .env
```

3. Add your API keys to `.env`:
```env
ANTHROPIC_API_KEY=your_key_here  # Optional, needs payment
GOOGLE_API_KEY=your_key_here     # Recommended, free tier
PERPLEXITY_API_KEY=your_key_here # Optional
```

Get API keys:
- **Gemini** (recommended): https://aistudio.google.com/app/apikey
- Claude: https://console.anthropic.com/ (requires payment)
- Perplexity: https://www.perplexity.ai/settings/api (requires payment)

4. Run it:
```bash
npm start
```

Server starts on `http://localhost:3000`

## Usage

### Test with sample prompt:
```bash
npm test
```

### Use custom prompt:
```bash
node src/test.js "Your prompt here"
```

### Use the API:
```bash
POST http://localhost:3000/api/compare
Content-Type: application/json

{
  "prompt": "I love cooking. Can this become a business?"
}
```

## Project Structure

```
src/
├── index.js              # Entry point
├── app.js                # Express server & API routes  
├── config.js             # API keys & settings
├── orchestrator.js       # Sends prompts to all LLMs in parallel
├── normalizer.js         # Structures responses for comparison
└── services/             # One service per LLM provider
    ├── claudeService.js
    ├── geminiService.js
    └── perplexityService.js
```

## How It Works

1. **Parallel Execution**: Same prompt sent to all LLMs at once using `Promise.allSettled()`
2. **Response Normalization**: Different output formats converted to common structure
3. **Comparison**: Evaluates based on:
   - Clarity (30%) - Is it well-structured?
   - Completeness (40%) - Did it answer all parts?
   - Actionability (20%) - Are there concrete next steps?
   - Performance (10%) - Speed and cost

See [COMPARISON_LOGIC.md](COMPARISON_LOGIC.md) for detailed scoring methodology.

## Why Different Models Matter

**Gemini 2.5 Flash** (Currently using)
- Free tier available
- Fast enough (~18 seconds)
- Good quality responses
- Best for prototypes/testing

**Claude Haiku 4.5** (Configured but not tested)
- Very fast (1-2 seconds)
- Excellent structured output
- Costs $0.0007 per request
- Best for production if you have budget

**Perplexity Sonar** (Configured but not tested)
- Real-time web search
- Includes citations
- Slowest and most expensive
- Good when current market data needed

## Error Handling

The system handles:
- Missing API keys (that provider is skipped)
- Request timeouts (configurable per provider)
- Network failures (returns error details)
- Partial failures (continues with working providers)

This is actually a feature - if one LLM is down, you still get results from others.

## Cost & Performance

Based on typical request (500 input + 500 output tokens):

| Provider | Speed | Cost/Request | Free Tier? |
|----------|-------|--------------|------------|
| Gemini | ~18s | $0.0005 | Yes |
| Claude | ~2s | $0.0007 | No |
| Perplexity | ~30s | $0.0010 | No |

At 1000 requests/day:
- Gemini: Free (within limits)
- Claude: ~$0.70/day
- Perplexity: ~$1/day

## Architecture Decisions

### Why separate service classes?
Each LLM has different APIs. Keeping them separate makes it easy to:
- Add/remove providers
- Test each independently  
- Handle provider-specific errors

### Why Promise.allSettled?
Unlike `Promise.all`, it doesn't fail if one provider fails. Get results from whoever responds.

### Why normalize responses?
LLMs return different formats (bullets vs paragraphs vs numbered lists). Normalization makes them comparable.

## Production Considerations

This is a working prototype. For production, you'd want:

**Short term** (1-2 weeks):
- Add PostgreSQL to store prompts & responses
- Redis caching for duplicate prompts (save ~40% of costs)
- Rate limiting (10 requests/min per IP)

**Medium term** (1-3 months):
- Queue system (Bull/BullMQ) for async processing
- Load balancing for multiple instances
- Monitoring (track latency, errors, costs)

**Long term** (3-6 months):
- A/B testing different models per use case
- Smart routing (route by prompt type)
- Advanced caching with semantic similarity

## Trade-offs & Assumptions

**Normalization assumptions:**
- Keywords like "target market" near a list = that's the markets section
- Numbered lists = high-priority insights
- 15-20 words per sentence = good readability

**Why Gemini for this demo:**
- Free tier is enough for testing
- Quality is good enough to prove the concept
- Didn't want to spend money for a prototype

**What I'd do differently:**
- Test with more diverse prompts
- Add semantic caching (similar prompts)
- Build a simple UI for easier testing

## Assignment Requirements Met

- Separate backend app (not in LLM UI)  
- Uses official APIs with proper SDKs  
- Clean service abstraction (one class per provider)  
- Same prompt sent to all models  
- Structured output schema for comparison  
- Response normalization logic  
- Error handling & timeouts  
- Cost and latency tracking  
- Comparison methodology documented  
- Trade-offs clearly stated  

## Questions I Can Answer

- Why this architecture?
- How does error handling work?
- How are responses normalized?
- What's the comparison logic?
- How would this scale?
- Why these specific design choices?

## License

MIT
