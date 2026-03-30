<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { LoaderCircle, Send, Square } from '@lucide/vue'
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

function onPrimaryAction(): void {
  if (isStreaming.value) {
    chat.abort()
    return
  }
  onSend()
}

function onInputKeydown(e: KeyboardEvent): void {
  if (e.key !== 'Enter' || e.shiftKey) return
  e.preventDefault()
  if (isStreaming.value || !input.value.trim()) return
  onSend()
}
</script>

<template>
  <div class="flex h-full min-h-0 flex-col bg-stone-100 text-stone-900">
    <header
      class="shrink-0 border-b border-stone-200 bg-white px-4 py-3 shadow-sm"
    >
      <h1 class="text-base font-semibold tracking-tight">单会话聊天（Mock 流式）</h1>
      <p class="mt-0.5 text-xs text-stone-500">
        Enter 发送，Shift+Enter 换行。刷新或关闭会清空会话。「触发错误」可演示报错。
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
        在下方输入消息，按 Enter 或点击右侧发送按钮；助手将以 Mock 方式逐段回复。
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
          placeholder="输入消息…（Enter 发送，Shift+Enter 换行）"
          @keydown="onInputKeydown"
        />
      </div>
      <div class="mt-2 flex justify-end">
        <button
          type="button"
          class="inline-flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
          :class="
            isStreaming
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50'
          "
          :disabled="!isStreaming && !input.trim()"
          :aria-busy="isStreaming"
          :title="isStreaming ? '中止生成' : '发送消息'"
          :aria-label="isStreaming ? '中止生成（生成中）' : '发送消息'"
          @click="onPrimaryAction()"
        >
          <Send
            v-if="!isStreaming"
            aria-hidden="true"
            class="translate-x-px translate-y-px"
            :size="22"
            :stroke-width="2"
          />
          <!-- Lucide 无单一「加载+停止」字形：外圈加载 + 居中停止方块，合成一种状态 -->
          <span
            v-else
            class="relative flex size-9 items-center justify-center"
            aria-hidden="true"
          >
            <LoaderCircle
              class="absolute animate-spin text-white/80"
              :size="26"
              :stroke-width="2"
            />
            <Square
              class="relative z-[1] fill-white text-white"
              :size="11"
              :stroke-width="2"
            />
          </span>
        </button>
      </div>
    </footer>
  </div>
</template>
