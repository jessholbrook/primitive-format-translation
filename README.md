# Format Translation

Transform content across formats through branching AI pipelines.

## Concept

Content doesn't have a single "best" format — a paragraph works for reading, a table works for comparison, a diagram works for structure. Format Translation lets you pour source text through a tree of format transformations, where each output can branch into further translations. The result is a visual pipeline that reveals how the same information reshapes itself across representations.

```
Source Text ──→ 📝 Prose ──→ 🎋 Haiku
             ──→ 📊 Table ──→ 💻 Code
             ──→ 🔀 Mermaid Diagram
```

![Demo](screenshot.png)

## Formats

- 📝 **Prose** — Flowing narrative text
- • **Bullet Points** — Hierarchical lists
- 📊 **Table** — Structured markdown tables
- 🔀 **Mermaid Diagram** — Visual flowcharts and diagrams
- 🎋 **Haiku** — 5-7-5 syllable poetry
- 💻 **Code** — Runnable, structured code
- 🎵 **Song Lyrics** — Verse/chorus structure
- 📧 **Email** — Professional email with headers

## Getting Started

```bash
git clone <repo-url>
cd primitive-format-translation
npm install
```

Create a `.env.local` file:

```
ANTHROPIC_API_KEY=your-key-here
```

Run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How It Works

1. Enter or paste source text into the input area
2. Click **+ Add format** to create a format node
3. Hit **Generate** to translate the source into that format
4. Each completed node can branch — add child nodes to translate *that* output into yet another format
5. Every step feeds the next, so you can chain transformations: Text → Table → Code

## Stack

- **Next.js** (App Router)
- **Tailwind CSS**
- **Claude API** (claude-sonnet-4-20250514)

## Part of

This is one of 7 demos for **New Interaction Primitives for GenAI** — a collection exploring novel ways to interact with large language models beyond the standard chat interface.
