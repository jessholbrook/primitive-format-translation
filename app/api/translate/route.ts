import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const { text, fromFormat, toFormat } = await request.json();

    if (!text || !toFormat) {
      return NextResponse.json(
        { error: "Missing required fields: text, toFormat" },
        { status: 400 }
      );
    }

    const fromLabel = fromFormat || "original text";

    const systemPrompt = `You are a content format translator. Your job is to faithfully convert content from one format to another while preserving the core meaning and key information.

Rules:
- Preserve ALL key facts, data points, and relationships from the source
- Adapt the presentation style to match the target format perfectly
- Do not add commentary or meta-text — output ONLY the translated content
- For code output, make it runnable and well-structured
- For tables, use clean markdown table syntax
- For mermaid diagrams, use valid mermaid syntax
- For haiku, follow the 5-7-5 syllable structure strictly
- For bullet points, use hierarchical structure where appropriate
- For song lyrics, include verse/chorus structure
- For email, include To/From/Subject headers and professional formatting`;

    const userPrompt = `Convert the following content from "${fromLabel}" format to "${toFormat}" format.

SOURCE CONTENT:
${text}

OUTPUT (${toFormat} format only, no explanation):`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2048,
      messages: [{ role: "user", content: userPrompt }],
      system: systemPrompt,
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "Unexpected response type" },
        { status: 500 }
      );
    }

    return NextResponse.json({ result: content.text });
  } catch (error: unknown) {
    console.error("Translation error:", error);
    const message =
      error instanceof Error ? error.message : "Translation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
