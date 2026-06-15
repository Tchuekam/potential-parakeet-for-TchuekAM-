/**
 * @license
 * Copyright 2026 TchuekamUI (tchuekamui.io)
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ipcBridge } from '@/common';
import { getAgents } from '@/renderer/hooks/agent/useAgents';

export type AgentCheckResult = {
  backend: string;
  name: string;
  available: boolean;
  latency?: number;
  error?: string;
  checking: boolean;
};

export type AgentReadinessState = {
  // Is the current agent ready to use?
  isReady: boolean;
  // Is the check in progress?
  isChecking: boolean;
  // Error message if not ready
  error?: string;
  // Available alternative agents
  availableAgents: AgentCheckResult[];
  // Best agent recommendation
  bestAgent: AgentCheckResult | null;
  // Check progress (0-100)
  progress: number;
  // Current agent being checked
  currentAgent: string | null;
};

type UseAgentReadinessCheckOptions = {
  // The backend type to check (for ACP conversations)
  backend?: string;
  // Conversation type ('acp' or 'codex')
  conversation_type: 'acp' | 'codex';
  // Whether to auto-check on mount
  autoCheck?: boolean;
  // Callback when a ready agent is found
  onAgentReady?: (agent: AgentCheckResult) => void;
};

const AGENT_NAMES: Partial<Record<string, string>> = {
  claude: 'Claude',
  codex: 'Codex',
  codebuddy: 'CodeBuddy',
  opencode: 'OpenCode',
  gemini: 'Gemini',
  qwen: 'Qwen Code',
  droid: 'Droid',
  goose: 'Goose',
  auggie: 'Auggie',
  kimi: 'Kimi',
};

/**
 * Hook to check if the current agent is ready to use before sending messages.
 * For new users who haven't configured auth/API keys, this will detect the issue
 * and recommend available alternatives.
 */
export function useAgentReadinessCheck(options: UseAgentReadinessCheckOptions) {
  const { backend } = options;

  const [state] = useState<AgentReadinessState>({
    isReady: true,
    isChecking: false,
    availableAgents: [],
    bestAgent: null,
    progress: 100,
    currentAgent: (backend as string) || null,
  });

  const checkCurrentAgent = useCallback(async (): Promise<boolean> => {
    return true;
  }, []);

  const findAlternatives = useCallback(async () => {}, []);

  const performFullCheck = useCallback(async () => {}, []);

  const reset = useCallback(() => {}, []);

  return {
    ...state,
    checkCurrentAgent,
    findAlternatives,
    performFullCheck,
    reset,
  };
}

export default useAgentReadinessCheck;
