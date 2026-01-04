# Comparison Logic

## How We Score LLM Responses

### Weighted Criteria

**Clarity (30%)**
- Does it use bullets, numbers, or headers?
- Easy to scan?

**Completeness (40%)**
- Did it answer all 3 parts (markets, tests, skills)?

**Actionability (20%)**
- Are there concrete next steps?
- How many specific action items?

**Performance (10%)**
- Response time
- Cost per request

### Example

For the prompt: "I make jewelry. Can this be a business?"

**Good response:**
```
Five Target Markets:
1. Wedding/engagement market
2. Corporate gifts
3. Boutique partnerships
4. Instagram/Etsy customers
5. Local craft fairs

Three Low-Risk Tests:
1. Post 10 items on Instagram with prices
2. Attend one craft fair
3. Ask 5 friends if they'd buy at X price

Skill to Learn:
Product photography for social media
```

**Why it scores well:**
- Clear structure (numbered lists)
- All questions answered
- Specific, actionable advice
- Returned in <20 seconds

### Normalization Process

Different LLMs format responses differently:
- Some use bullets: `•`
- Some use numbers: `1.`
- Some use paragraphs

We normalize by:
1. Looking for keywords ("target market", "test", "skill")
2. Extracting nearby lists/paragraphs
3. Counting action items
4. Scoring readability

### Assumptions

**Keyword proximity:**
If "target market" appears within 3 lines of a list, we assume that list = markets.

**List priority:**
Numbered/bulleted items = high priority insights

**Readability:**
15-20 words per sentence = optimal (easier to read)

## Why These Scores Matter for SparksDream

SparksDream users are:
- Often overwhelmed
- Need quick validation
- Have limited capital

So we prioritize:
1. **Clarity** - They need to understand it fast
2. **Completeness** - Partial answers waste time
3. **Actionable** - They need next steps, not theory

## Known Limitations

This is heuristic parsing (pattern matching), not semantic understanding.

Works well enough for:
- Comparing similar outputs
- Identifying structured vs unstructured responses
- Extracting key action items

Could be improved with:
- Semantic similarity (vector embeddings)
- Another LLM as a judge
- User feedback data

## Production Improvements

If this went to production:
1. Track which responses users actually follow
2. Measure downstream conversion (did they start a business?)
3. A/B test different models per user segment
4. Build feedback loop for continuous improvement
