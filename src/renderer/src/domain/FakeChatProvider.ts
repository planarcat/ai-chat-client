import type { ChatMessage, ChatProvider } from './chatTypes'
import { SIMULATE_STREAM_ERROR } from './mockConfig'

/** 每次追加字符数 */
const CHUNK_CHARS = 4
/** 块之间延迟（ms） */
const CHUNK_DELAY_MS = 45

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const t = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      if (signal.aborted) {
        reject(new DOMException('Aborted', 'AbortError'))
        return
      }
      resolve()
    }, ms)
    const onAbort = (): void => {
      clearTimeout(t)
      signal.removeEventListener('abort', onAbort)
      reject(new DOMException('Aborted', 'AbortError'))
    }
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

export class FakeChatProvider implements ChatProvider {
  async streamReply(
    history: ChatMessage[],
    userText: string,
    signal: AbortSignal,
    append: (delta: string) => void
  ): Promise<void> {
    if (SIMULATE_STREAM_ERROR && userText.includes('触发错误')) {
      await sleep(80, signal)
      throw new Error('Mock：模拟流式生成失败（输入含「触发错误」）')
    }

    const historyHint =
      history.length > 0
        ? `\n\n（上下文共 ${history.length} 条消息，此为 Mock，未真正理解。）`
        : ''

    const body =
      `这是进程内 Mock 的流式回复。\n\n您刚发送的内容：\n${userText}${historyHint}\n\n` +
      `若需演示错误提示，请在消息中加入「触发错误」。中止按钮可随时打断生成。`

    for (let i = 0; i < body.length; i += CHUNK_CHARS) {
      if (signal.aborted) {
        throw new DOMException('Aborted', 'AbortError')
      }
      const slice = body.slice(i, i + CHUNK_CHARS)
      append(slice)
      await sleep(CHUNK_DELAY_MS, signal)
    }
  }
}
