import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`)/g).filter(Boolean).map((segment, index) => {
    if (segment.startsWith("`") && segment.endsWith("`")) {
      return (
        <code className="rounded-md bg-muted px-1.5 py-0.5 text-sm" key={`${segment}-${index}`}>
          {segment.slice(1, -1)}
        </code>
      );
    }

    return <span key={`${segment}-${index}`}>{segment}</span>;
  });
}

function renderParagraphBlock(block: string, key: string): ReactNode {
  const lines = block.split("\n").filter(Boolean);

  if (lines.every((line) => /^- /.test(line))) {
    return (
      <ul className="list-disc space-y-2 pl-5" key={key}>
        {lines.map((line) => (
          <li key={line}>{renderInline(line.replace(/^- /, ""))}</li>
        ))}
      </ul>
    );
  }

  if (lines.every((line) => /^\d+\. /.test(line))) {
    return (
      <ol className="list-decimal space-y-2 pl-5" key={key}>
        {lines.map((line) => (
          <li key={line}>{renderInline(line.replace(/^\d+\. /, ""))}</li>
        ))}
      </ol>
    );
  }

  const firstLine = lines[0] ?? "";

  if (firstLine.startsWith("### ")) {
    return (
      <h3 className="font-heading text-lg font-semibold" key={key}>
        {firstLine.replace(/^### /, "")}
      </h3>
    );
  }

  if (firstLine.startsWith("## ")) {
    return (
      <h2 className="font-heading text-xl font-semibold" key={key}>
        {firstLine.replace(/^## /, "")}
      </h2>
    );
  }

  if (firstLine.startsWith("# ")) {
    return (
      <h1 className="font-heading text-2xl font-semibold" key={key}>
        {firstLine.replace(/^# /, "")}
      </h1>
    );
  }

  return (
    <p className="whitespace-pre-wrap" key={key}>
      {renderInline(block)}
    </p>
  );
}

export function MessageContent({ content }: Readonly<{ content: string }>) {
  const segments = content.split(/```/g);

  return (
    <div className="prose-output space-y-4 text-sm sm:text-[15px]">
      {segments.map((segment, index) => {
        if (index % 2 === 1) {
          const [firstLine, ...rest] = segment.split("\n");
          const language = firstLine.trim();
          const code = rest.join("\n");

          return (
            <div key={`code-${index}`}>
              {language && <div className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{language}</div>}
              <pre>
                <code>{code.trim()}</code>
              </pre>
            </div>
          );
        }

        return segment
          .split(/\n{2,}/)
          .filter((block) => block.trim())
          .map((block, blockIndex) => renderParagraphBlock(block, `text-${index}-${blockIndex}`));
      })}
    </div>
  );
}

