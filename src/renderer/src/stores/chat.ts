import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import type { ChatMessage } from '@renderer/domain/chatTypes'
import { createProvider } from '@renderer/domain/createProvider'

export const useChatStore = defineStore('chat', () => {
  const messages = ref<ChatMessage[]>([])
  const isStreaming = ref(false)
  const errorBanner = ref<string | null>(null)
  const abortController = shallowRef<AbortController | null>(null)

  const provider = shallowRef(createProvider())

  function abort(): void {
    abortController.value?.abort()
  }

  async function send(userText: string): Promise<void> {
    const text = userText.trim()
    if (!text || isStreaming.value) return

    errorBanner.value = null

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text
    }
    const assistantId = crypto.randomUUID()
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: ''
    }

    const historySnapshot = messages.value.map((m) => ({ ...m }))

    messages.value.push(userMsg, assistantMsg)

    const ctrl = new AbortController()
    abortController.value = ctrl
    isStreaming.value = true

    const appendDelta = (delta: string): void => {
      const m = messages.value.find((x) => x.id === assistantId)
      if (m) m.content += delta
    }

    try {
      await provider.value.streamReply(historySnapshot, text, ctrl.signal, appendDelta)
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e))
      if (err.name === 'AbortError') {
        errorBanner.value = '已中止生成。'
      } else {
        errorBanner.value = err.message || '生成失败，请重试。'
      }
    } finally {
      isStreaming.value = false
      abortController.value = null
    }
  }

  return {
    messages,
    isStreaming,
    errorBanner,
    send,
    abort
  }
})
