import { apiFetch } from "@/lib/api";

export const UNREAD_CHAT_EVENT = "autonex:unread-chat";

export type UnreadChatDetail = { jumlah: number };

export async function fetchUnreadChatCount(): Promise<number> {
  const data = await apiFetch<{ jumlah?: unknown }>(
    "/api/percakapan/belum-dibaca",
  );
  return typeof data.jumlah === "number" ? data.jumlah : 0;
}

export function emitUnreadChatCount(jumlah: number) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<UnreadChatDetail>(UNREAD_CHAT_EVENT, {
      detail: { jumlah },
    }),
  );
}

export async function markConversationRead(percakapanId: string) {
  const data = await apiFetch<{ jumlah?: unknown }>(
    `/api/percakapan/${encodeURIComponent(percakapanId)}/baca`,
    { method: "POST" },
  );
  const jumlah = typeof data.jumlah === "number" ? data.jumlah : 0;
  emitUnreadChatCount(jumlah);
  return jumlah;
}
