import { useEffect, useRef, useState } from 'react';
import { createTools } from './tools.js';

/**
 * Đăng ký tool với trình duyệt qua W3C WebMCP (navigator.modelContext).
 * - Guard: chỉ đăng ký khi 'modelContext' in navigator (trình duyệt/extension hỗ trợ).
 * - Đăng ký trong useEffect, gỡ bằng unregisterTool() khi unmount (không rò rỉ tool,
 *   an toàn với StrictMode mount -> unmount -> mount).
 * - Dùng ref để handler luôn đọc state mới nhất mà không phải đăng ký lại mỗi lần render.
 *
 * Trả về danh sách tool (để Agent Inspector trong trang dùng khi trình duyệt chưa hỗ trợ WebMCP).
 */
export function useWebMCPTools({ commitDraft, askConsent }) {
  const deps = useRef({ commitDraft, askConsent });
  deps.current = { commitDraft, askConsent };

  const [tools] = useState(() =>
    createTools({
      commitDraft: (d) => deps.current.commitDraft(d),
      askConsent: (r) => deps.current.askConsent(r)
    })
  );
  const [support, setSupport] = useState({ native: false, registered: [] });

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('modelContext' in navigator) || !navigator.modelContext) {
      setSupport({ native: false, registered: [] });
      return;
    }
    const mc = navigator.modelContext;
    const handles = [];
    const registered = [];

    for (const tool of tools) {
      try {
        // Một số bản triển khai trả về handle có unregister(); bản khác dùng unregisterTool(name)
        handles.push(mc.registerTool(tool));
        registered.push(tool.name);
      } catch (err) {
        console.warn('[WebMCP] registerTool failed', tool.name, err);
      }
    }
    setSupport({ native: true, registered });

    return () => {
      tools.forEach((tool, i) => {
        try {
          if (handles[i] && typeof handles[i].unregister === 'function') handles[i].unregister();
          else mc.unregisterTool?.(tool.name);
        } catch (err) {
          console.warn('[WebMCP] unregisterTool failed', tool.name, err);
        }
      });
    };
  }, [tools]);

  return { tools, support };
}
