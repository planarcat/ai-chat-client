<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref, nextTick, watch } from 'vue'
import { useChatStore } from '@renderer/stores/chat'

const chat = useChatStore()
const { messages, isStreaming, errorBanner } = storeToRefs(chat)

const input = ref('')
const listRef = ref<HTMLElement | null>(null)

async function scrollToBottom(): Promise<void> {
  await nextTick()
  const el = listRef.value
  if (el) el.scrollTop = el.scrollHeight
}

watch(
  () => messages.value.length,
  () => {
    void scrollToBottom()
  }
)

watch(
  () => messages.value.map((m) => m.content).join('\n'),
  () => {
    void scrollToBottom()
  }
)

function onSend(): void {
  const t = input.value
  input.value = ''
  void chat.send(t)
}
</script>

<template>
  <div class="flex h-full min-h-0 flex-col bg-stone-100 text-stone-900">
    <header
      class="shrink-0 border-b border-stone-200 bg-white px-4 py-3 shadow-sm"
    >
      <h1 class="text-base font-semibold tracking-tight">单会话聊天（Mock 流式）</h1>
      <p class="mt-0.5 text-xs text-stone-500">
        刷新或关闭窗口会清空会话。输入「触发错误」可演示错误提示。
      </p>
    </header>

    <div
      v-if="errorBanner"
      class="shrink-0 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900"
      role="status"
    >
      {{ errorBanner }}
    </div>

    <div
      ref="listRef"
      class="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4"
    >
      <div
        v-if="messages.length === 0"
        class="rounded-lg border border-dashed border-stone-300 bg-white/60 px-4 py-8 text-center text-sm text-stone-500"
      >
        在下方输入消息并发送，助手回复将以 Mock 方式逐段显示。
      </div>

      <div
        v-for="m in messages"
        :key="m.id"
        class="flex"
        :class="m.role === 'user' ? 'justify-end' : 'justify-start'"
      >
        <div
          class="max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm"
          :class="
            m.role === 'user'
              ? 'bg-indigo-600 text-white'
              : 'border border-stone-200 bg-white text-stone-800'
          "
        >
          <div class="mb-1 text-[10px] font-medium uppercase tracking-wide opacity-70">
            {{ m.role === 'user' ? '我' : '助手' }}
          </div>
          <div class="message-body whitespace-pre-wrap break-words">{{ m.content }}</div>
        </div>
      </div>
    </div>

    <footer class="shrink-0 border-t border-stone-200 bg-white p-3">
      <div class="flex gap-2">
        <textarea
          v-model="input"
          rows="3"
          class="min-h-[4.5rem] flex-1 resize-y rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-indigo-500/30 focus:border-indigo-400 focus:ring-2"
          placeholder="输入消息…（多行换行用 Enter；点击下方发送）"
          :disabled="isStreaming"
        />
      </div>
      <div class="mt-2 flex justify-end gap-2">
        <button
          type="button"
          class="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
          :disabled="!isStreaming"
          @click="chat.abort()"
        >
          中止生成
        </button>
        <button
          type="button"
          class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          :disabled="isStreaming || !input.trim()"
          @click="onSend()"
        >
          发送
        </button>
      </div>
    </footer>
  </div>
</template>
