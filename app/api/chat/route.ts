import { modelConfig, systemPrompt } from "@/lib/ai";

const demoResponse =
  "Hello! I'm your streaming AI assistant. This response is being streamed token by token so you can test the chat experience, stop button, scrolling, and multiple conversation turns.";

export async function POST() {
  console.log(
    `Streaming demo using ${modelConfig.provider}/${modelConfig.model}`
  );

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const words = demoResponse.split(" ");

      // Simulate the delay before the first AI token.
      await new Promise((resolve) => setTimeout(resolve, 800));

      for (const word of words) {
        controller.enqueue(encoder.encode(word + " "));

        // Simulate token-by-token streaming.
        await new Promise((resolve) => setTimeout(resolve, 80));
      }

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}