export type Role = 'user' | 'assistant'

export interface ChatMessage {
  id: string
  role: Role
  content: string
}

/** 流式：向回调增量吐字；须响应 AbortSignal */
export interface ChatProvider {
  streamReply(
    history: ChatMessage[],
    userText: string,
    signal: AbortSignal,
    append: (delta: string) => void
  ): Promise<void>
}
