# Setup Guide

## Installation (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Get API Keys

You need at least one API key. **Gemini is recommended** (free tier).

**Gemini (Free):**
1. Go to https://aistudio.google.com/app/apikey
2. Sign in with Google
3. Click "Create API key"
4. Copy the key

**Claude (Paid):**
- https://console.anthropic.com/
- Requires payment ($5 minimum)

**Perplexity (Paid):**
- https://www.perplexity.ai/settings/api
- Requires payment

### Step 3: Configure

```bash
# Linux/Mac/Git Bash:
cp .env.example .env

# Windows PowerShell:
Copy-Item .env.example .env
```

Edit `.env` and add your key(s):
```env
GOOGLE_API_KEY=AIzaSy...your_key
```

### Step 4: Test

```bash
npm test
```

You should see Gemini respond with business advice.

## Troubleshooting

**"Module not found"**
- Run `npm install`

**"API key not configured"**
- Check `.env` file exists (not `.env.example`)
- Make sure no extra spaces in the key

**"Rate limit exceeded" (Gemini)**
- Free tier: 15 requests/minute
- Wait a minute and retry

**Port 3000 already in use**
- Change `PORT=3001` in `.env`

## What to Submit

Include:
- All source code (`src/` folder)
- `package.json` and `package-lock.json`
- `README.md`, `SETUP.md`, `COMPARISON_LOGIC.md`
- `.env.example` (NOT your actual `.env`)

Exclude:
- `node_modules/` (too large)
- `.env` (contains your private API keys)

Zip it up:
```
SparksDream_LLM_Comparison_[YourName].zip
```

## Demo Tips

1. Start with explaining the problem (hobby → business validation)
2. Show the code structure (`src/` folder)
3. Run `npm test` live
4. Walk through one service file to show API integration
5. Explain error handling (2/3 providers failed, system still works)
6. Discuss trade-offs (free vs paid, speed vs quality)

Good luck!
