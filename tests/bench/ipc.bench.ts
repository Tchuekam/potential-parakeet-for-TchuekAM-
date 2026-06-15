import { bench, describe } from 'vitest';

describe('IPC Serialization Overhead', () => {
  const mockPayload = {
    conversationId: 'c_123456789',
    messages: Array.from({ length: 50 }).map((_, i) => ({
      id: `msg_${i}`,
      type: 'text',
      content: 'This is a mock message content that represents a typical chat message length in the application to test serialization overhead.',
      position: i % 2 === 0 ? 'right' : 'left',
      createdAt: Date.now()
    })),
    metadata: {
      model: 'gpt-4',
      temperature: 0.7,
      maxTokens: 2000
    }
  };

  const serialized = JSON.stringify(mockPayload);

  bench('JSON.stringify (50 messages)', () => {
    JSON.stringify(mockPayload);
  });

  bench('JSON.parse (50 messages)', () => {
    JSON.parse(serialized);
  });
});
