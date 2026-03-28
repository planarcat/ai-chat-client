import type { ChatProvider } from './chatTypes'
import { FakeChatProvider } from './FakeChatProvider'

/**
 * 本里程碑仅有 FakeChatProvider；通过 VITE_USE_MOCK 预留切换，避免业务写死 new。
 * VITE_USE_MOCK=false 时仍回退到 Fake（无真实后端）。
 */
export function createProvider(): ChatProvider {
  const useMock = import.meta.env.VITE_USE_MOCK !== 'false'
  if (useMock) {
    return new FakeChatProvider()
  }
  return new FakeChatProvider()
}
