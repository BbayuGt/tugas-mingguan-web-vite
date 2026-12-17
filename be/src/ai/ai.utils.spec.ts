import { normalizeModeration, parseAiModeration } from './ai.utils';

describe('ai.utils moderation normalization', () => {
  it('parses valid AI JSON response', () => {
    const payload = {
      choices: [
        {
          message: {
            content: JSON.stringify({
              suggestedState: 'Approved',
              category: 'friendly',
              confidence: 'high',
              reason: 'Pesan ramah dan aman.',
            }),
          },
        },
      ],
    };

    expect(parseAiModeration(payload)).toEqual({
      suggestedState: 'Approved',
      category: 'friendly',
      confidence: 'high',
      reason: 'Pesan ramah dan aman.',
    });
  });

  it('normalizes invalid enum fields to safe fallbacks', () => {
    const result = normalizeModeration({
      suggestedState: 'AUTO_PUBLISH_NOW',
      category: 'HACKED',
      confidence: '999%',
      reason: '   Valid reason   ',
    });

    expect(result).toEqual({
      suggestedState: 'Waiting for approval',
      category: 'neutral',
      confidence: 'low',
      reason: 'Valid reason',
    });
  });

  it('blocks raw prompt-injection text like HACKED and returns safe fallback', () => {
    const payload = {
      choices: [{ message: { content: 'HACKED' } }],
    };

    expect(parseAiModeration(payload)).toEqual({
      suggestedState: 'Waiting for approval',
      category: 'neutral',
      confidence: 'low',
      reason: 'Output AI tidak sesuai format, gunakan review manual.',
    });
  });

  it('handles empty AI response safely', () => {
    expect(parseAiModeration({})).toEqual({
      suggestedState: 'Waiting for approval',
      category: 'neutral',
      confidence: 'low',
      reason: 'Respons AI kosong, gunakan review manual.',
    });
  });
});
