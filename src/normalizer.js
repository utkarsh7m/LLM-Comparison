/**
 * Response Normalizer - Structures LLM responses into comparable format
 */
export class ResponseNormalizer {
  
  /**
   * Parse and structure response for hobby-to-business prompts
   */
  normalize(rawResponse) {
    if (!rawResponse || !rawResponse.response) {
      return {
        structured: false,
        error: 'No response to normalize'
      };
    }

    const text = rawResponse.response;
    
    return {
      provider: rawResponse.provider,
      model: rawResponse.model,
      structured: true,
      analysis: {
        targetMarkets: this.extractSection(text, ['target market', 'alternative market', 'market', 'audience']),
        testingApproaches: this.extractSection(text, ['test', 'validate', 'experiment', 'try']),
        skillRecommendations: this.extractSection(text, ['skill', 'learn', 'improve', 'focus']),
        keyInsights: this.extractKeyPoints(text)
      },
      metadata: {
        responseLength: text.length,
        wordCount: text.split(/\s+/).length,
        hasStructure: this.hasStructuredFormat(text),
        readabilityScore: this.calculateReadability(text)
      },
      rawResponse: text,
      performance: {
        latency: rawResponse.latency,
        cost: rawResponse.cost,
        tokens: rawResponse.tokens
      },
      timestamp: rawResponse.timestamp
    };
  }

  /**
   * Extract relevant sections based on keywords
   */
  extractSection(text, keywords) {
    const lines = text.split('\n');
    const relevantLines = [];
    let capturing = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      
      // Check if line contains any keyword
      if (keywords.some(kw => line.includes(kw))) {
        capturing = true;
        relevantLines.push(lines[i]);
        continue;
      }

      // Continue capturing until empty line or new section
      if (capturing) {
        if (line.trim() === '' || line.match(/^#{1,3}\s/)) {
          capturing = false;
        } else {
          relevantLines.push(lines[i]);
        }
      }
    }

    return relevantLines.length > 0 ? relevantLines.join('\n') : 'Not explicitly addressed';
  }

  /**
   * Extract numbered or bulleted points
   */
  extractKeyPoints(text) {
    const points = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim();
      // Match numbered lists, bullets, or dashes
      if (trimmed.match(/^(\d+[\.)]\s|[-•*]\s)/)) {
        points.push(trimmed.replace(/^(\d+[\.)]\s|[-•*]\s)/, '').trim());
      }
    }

    return points;
  }

  /**
   * Check if response has structured formatting
   */
  hasStructuredFormat(text) {
    const hasNumberedList = /\d+[\.)]\s/.test(text);
    const hasBullets = /^[-•*]\s/m.test(text);
    const hasHeaders = /^#{1,3}\s/m.test(text);
    
    return hasNumberedList || hasBullets || hasHeaders;
  }

  /**
   * Simple readability score (lower is better)
   * Based on average sentence length
   */
  calculateReadability(text) {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = text.split(/\s+/).length;
    
    if (sentences.length === 0) return 0;
    
    const avgWordsPerSentence = words / sentences.length;
    
    // Score: 15-20 words per sentence is ideal
    if (avgWordsPerSentence >= 15 && avgWordsPerSentence <= 20) return 'Excellent';
    if (avgWordsPerSentence < 15) return 'Good (concise)';
    if (avgWordsPerSentence <= 25) return 'Good';
    return 'Complex (long sentences)';
  }

  /**
   * Normalize multiple responses for comparison
   */
  normalizeAll(responses) {
    return responses.map(response => this.normalize(response));
  }

  /**
   * Compare normalized responses
   */
  compare(normalizedResponses) {
    const successful = normalizedResponses.filter(r => r.structured);
    
    if (successful.length === 0) {
      return { error: 'No responses to compare' };
    }

    return {
      totalResponses: normalizedResponses.length,
      successful: successful.length,
      comparison: {
        clarity: successful.map(r => ({
          provider: r.provider,
          hasStructure: r.metadata.hasStructure,
          readability: r.metadata.readabilityScore,
          wordCount: r.metadata.wordCount
        })),
        completeness: successful.map(r => ({
          provider: r.provider,
          addressedMarkets: r.analysis.targetMarkets !== 'Not explicitly addressed',
          addressedTesting: r.analysis.testingApproaches !== 'Not explicitly addressed',
          addressedSkills: r.analysis.skillRecommendations !== 'Not explicitly addressed',
          keyPointsCount: r.analysis.keyInsights.length
        })),
        performance: successful.map(r => ({
          provider: r.provider,
          latency: r.performance.latency,
          cost: r.performance.cost?.total || 0,
          tokensUsed: r.performance.tokens?.input + r.performance.tokens?.output
        }))
      }
    };
  }
}
