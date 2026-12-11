import { useState } from 'react';

/** Client "người dùng" — chính người đang thao tác trên giao diện. */
export const humanClient = {
  isHuman: true,
  requestUserInteraction: (cb) => cb()
};

/** Gọi 1 tool, parse kết quả JSON trong content[0].text */
export function useToolCall(tool) {
  const [state, setState] = useState({ status: 'idle', data: null, error: null });

  async function run(input, client = humanClient) {
    setState({ status: 'loading', data: null, error: null });
    const res = await tool.execute(input, client);
    const parsed = JSON.parse(res.content[0].text);
    const next = res.isError
      ? { status: 'error', data: null, error: parsed }
      : { status: 'done', data: parsed, error: null };
    setState(next);
    return next;
  }
  return [state, run];
}
