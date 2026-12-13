import type { Metadata } from "next";
import { ChatRoomPage } from "@/components/account-pages";

export const metadata: Metadata = { title: "Ruang Chat" };
export default async function Page({
  params,
}: PageProps<"/chat/[percakapanId]">) {
  const { percakapanId } = await params;
  return <ChatRoomPage conversationId={percakapanId} />;
}
