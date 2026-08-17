"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const abortController = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAtBottom) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, isAtBottom]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const text = input.trim();

    if (!text || isStreaming) return;

    setInput("");

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    const assistantId = crypto.randomUUID();

    const assistantMessage: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
    };

    setMessages((current) => [
      ...current,
      userMessage,
      assistantMessage,
    ]);

    setIsStreaming(true);

    const controller = new AbortController();
    abortController.current = controller;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
        }),
      });

      if (!response.body) {
        throw new Error("No streaming response received.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value, {
          stream: true,
        });

        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  content: message.content + chunk,
                }
              : message
          )
        );
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      console.error(error);
    } finally {
      setIsStreaming(false);
      abortController.current = null;
    }
  }

  function handleStop() {
    abortController.current?.abort();
    setIsStreaming(false);
    abortController.current = null;
  }

  return (
    <main className="flex min-h-screen flex-col bg-zinc-950 text-white">
      <header className="border-b border-zinc-800 px-4 py-4">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-xl font-semibold">
            AI Streaming Chat
          </h1>

          <p className="text-sm text-zinc-400">
            Local streaming demo
          </p>
        </div>
      </header>

      <div
        className="flex-1 overflow-y-auto px-4 py-6"
        onScroll={(event) => {
          const element = event.currentTarget;

          const atBottom =
            element.scrollHeight -
              element.scrollTop -
              element.clientHeight <
            80;

          setIsAtBottom(atBottom);
        }}
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {messages.length === 0 && (
            <div className="flex min-h-[60vh] items-center justify-center text-center">
              <div>
                <h2 className="text-2xl font-semibold">
                  Start a conversation
                </h2>

                <p className="mt-2 text-zinc-400">
                  Try sending a message.
                </p>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex message-in ${
                message.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  message.role === "user"
                    ? "bg-blue-600"
                    : "bg-zinc-800"
                }`}
              >
                <p className="mb-1 text-xs font-medium opacity-60">
                  {message.role === "user" ? "You" : "Assistant"}
                </p>

                {message.role === "assistant" && !message.content ? (
  <div className="flex items-center gap-2 text-zinc-400">
    <span className="h-2 w-2 animate-pulse rounded-full bg-zinc-400" />
    <span>Thinking...</span>
  </div>
) : (
                  <div className="whitespace-pre-wrap">
                    {message.content}
                  </div>
                )}
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {!isAtBottom && (
        <button
          type="button"
          onClick={() =>
            messagesEndRef.current?.scrollIntoView({
              behavior: "smooth",
            })
          }
          className="fixed bottom-24 left-1/2 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black shadow-lg"
        >
          ↓ Jump to latest
        </button>
      )}

      <form
        onSubmit={handleSubmit}
        className="border-t border-zinc-800 bg-zinc-950 p-4"
      >
        <div className="mx-auto flex max-w-3xl gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Message the assistant..."
            className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none placeholder:text-zinc-500 focus:border-zinc-500"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={handleStop}
              className="rounded-xl bg-red-600 px-5 py-3 font-medium hover:bg-red-500"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="rounded-xl bg-white px-5 py-3 font-medium text-black hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send
            </button>
          )}
        </div>
      </form>
    </main>
  );
}