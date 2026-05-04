import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/context/AuthContext";

export interface ChatMessage {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  at: string; // ISO
}

interface GroupChatProps {
  projectId: string;
  seed?: ChatMessage[];
}

const initials = (name: string) =>
  name.split(" ").map((n) => n[0]).slice(0, 2).join("");

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function GroupChat({ projectId, seed = [] }: GroupChatProps) {
  const { user } = useAuth();
  const storageKey = `rn_chat_${projectId}`;
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw) as ChatMessage[];
    } catch {
      /* ignore */
    }
    return seed;
  });
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {
      /* ignore */
    }
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, storageKey]);

  const send = () => {
    const text = draft.trim();
    if (!text || !user) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m${Date.now()}`,
        authorId: user.id,
        authorName: user.name,
        text,
        at: new Date().toISOString(),
      },
    ]);
    setDraft("");
  };

  return (
    <div className="flex h-[28rem] flex-col rounded-lg border border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <p className="text-sm font-semibold">Group Chat</p>
        <p className="text-xs text-muted-foreground">Visible to project members and faculty.</p>
      </div>
      <ScrollArea className="flex-1 px-4 py-3">
        {messages.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No messages yet. Start the conversation.
          </p>
        ) : (
          <ul className="space-y-3">
            {messages.map((m) => {
              const mine = m.authorId === user?.id;
              return (
                <li key={m.id} className={`flex gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                  <Avatar className="h-7 w-7 shrink-0">
                    <AvatarFallback className={mine ? "bg-primary text-primary-foreground text-[10px]" : "bg-muted text-[10px]"}>
                      {initials(m.authorName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`max-w-[75%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
                    <div className={`rounded-lg px-3 py-2 text-sm ${mine ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                      {m.text}
                    </div>
                    <span className="mt-0.5 px-1 text-[10px] text-muted-foreground">
                      {mine ? "You" : m.authorName} · {fmtTime(m.at)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div ref={endRef} />
      </ScrollArea>
      <div className="flex gap-2 border-t border-border p-3">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Type a message…"
        />
        <Button onClick={send} disabled={!draft.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}