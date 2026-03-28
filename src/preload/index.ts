import { contextBridge } from 'electron'

// 占位：可按需通过 contextBridge 暴露窄 IPC；本里程碑 Mock 不依赖主进程。
contextBridge.exposeInMainWorld('appMeta', {
  name: 'ai-chat-client'
})
