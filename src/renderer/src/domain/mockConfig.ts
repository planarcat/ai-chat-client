/** 是否对用户输入中含「触发错误」时抛出 Mock 异常（可用 .env 覆盖） */
export const SIMULATE_STREAM_ERROR =
  import.meta.env.VITE_MOCK_SIMULATE_ERROR !== 'false'
