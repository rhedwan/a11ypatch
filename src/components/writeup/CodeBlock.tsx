import { useEffect, useMemo, useState } from "react";
import ShikiHighlighter, {
  createHighlighterCore,
  createJavaScriptRegexEngine,
} from "react-shiki/core";
import type { HighlighterCore } from "shiki/core";
import type { ShikiTransformer } from "shiki";
import { cn } from "@/lib/utils";

let highlighterPromise: Promise<HighlighterCore> | null = null;
let cachedHighlighter: HighlighterCore | null = null;

function getSharedHighlighter(): Promise<HighlighterCore> {
  if (cachedHighlighter) return Promise.resolve(cachedHighlighter);
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [import("@shikijs/themes/github-light")],
      langs: [import("@shikijs/langs/html"), import("@shikijs/langs/bash")],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    }).then((hl) => {
      cachedHighlighter = hl;
      return hl;
    });
  }
  return highlighterPromise;
}

function useSharedHighlighter(): HighlighterCore | null {
  const [hl, setHl] = useState<HighlighterCore | null>(cachedHighlighter);
  useEffect(() => {
    if (hl) return;
    let mounted = true;
    getSharedHighlighter()
      .then((instance) => {
        if (mounted) setHl(instance);
      })
      .catch(() => {
        // Fallback plain code block remains visible if highlighter init fails.
      });
    return () => {
      mounted = false;
    };
  }, [hl]);
  return hl;
}

export function CodeBlock({
  code,
  language = "html",
  compareTo,
  diffMode = false,
  compact = false,
  maxHeightClass = "max-h-72",
  className,
}: {
  code: string;
  language?: "html" | "bash";
  compareTo?: string;
  diffMode?: boolean;
  compact?: boolean;
  maxHeightClass?: string;
  className?: string;
}) {
  const highlighter = useSharedHighlighter();

  const { addedLines, removedCode, addedKey } = useMemo(() => {
    if (!diffMode || compareTo === undefined) {
      return { addedLines: new Set<number>(), removedCode: "", addedKey: "" };
    }
    const ref = new Set(compareTo.split("\n").map((l) => l.trim()));
    const lines = code.split("\n");
    const cur = new Set(lines.map((l) => l.trim()));
    const added = new Set<number>();
    lines.forEach((line, idx) => {
      if (!ref.has(line.trim())) {
        added.add(idx + 1);
      }
    });
    const removed = compareTo
      .split("\n")
      .filter((line) => line.trim() !== "" && !cur.has(line.trim()));
    return {
      addedLines: added,
      removedCode: removed.join("\n"),
      addedKey: Array.from(added).join(","),
    };
  }, [code, compareTo, diffMode]);

  const addTransformers = useMemo<ShikiTransformer[]>(() => {
    if (!diffMode || addedLines.size === 0) return [];
    return [
      {
        name: "a11y-diff-added",
        line(node, line) {
          if (addedLines.has(line)) {
            this.addClassToHast(node, "a11y-diff-add");
          }
        },
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diffMode, addedKey]);

  const delTransformers = useMemo<ShikiTransformer[]>(
    () => [
      {
        name: "a11y-diff-removed",
        line(node) {
          this.addClassToHast(node, "a11y-diff-del");
        },
      },
    ],
    [],
  );

  const trimmed = code.trimEnd();

  return (
    <div
      className={cn(
        "w-full min-w-0 max-w-full overflow-y-auto overflow-x-hidden rounded-md border border-border bg-muted/40 font-mono leading-relaxed",
        compact ? "p-2 text-[0.72rem]" : "p-3 text-[0.76rem]",
        maxHeightClass,
        className,
      )}
    >
      {highlighter ? (
        <div className="a11y-shiki">
          <ShikiHighlighter
            highlighter={highlighter}
            language={language}
            theme="github-light"
            showLanguage={false}
            addDefaultStyles={false}
            transformers={addTransformers}
          >
            {trimmed}
          </ShikiHighlighter>
          {removedCode && (
            <div className="mt-1.5 border-t border-fail/25 pt-1.5">
              <span className="sr-only">Removed lines:</span>
              <ShikiHighlighter
                highlighter={highlighter}
                language={language}
                theme="github-light"
                showLanguage={false}
                addDefaultStyles={false}
                transformers={delTransformers}
              >
                {removedCode}
              </ShikiHighlighter>
            </div>
          )}
        </div>
      ) : (
        <pre className="m-0 w-full max-w-full whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
          <code className="block w-full max-w-full whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
            {trimmed}
          </code>
        </pre>
      )}
    </div>
  );
}
