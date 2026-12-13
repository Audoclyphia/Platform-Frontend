"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, AlertCircle, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { CodePreview } from "./CodePreview";

interface MermaidPreviewProps {
  content: string;
}

let mermaidId = 0;

export function MermaidPreview({ content }: MermaidPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "rendered" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [scale, setScale] = useState(1);
  const idRef = useRef(`mermaid-${++mermaidId}`);

  useEffect(() => {
    if (!content?.trim()) {
      setStatus("error");
      setErrorMsg("Empty diagram content.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");
    setScale(1);

    let cancelled = false;

    const render = async () => {
      try {
        const mermaid = (await import("mermaid")).default;

        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          securityLevel: "loose",
          fontFamily: "JetBrains Mono, monospace",
          suppressErrorRendering: true,
        });

        // Override default error handler which appends error box to document body
        mermaid.parseError = (err, hash) => {
          console.warn("Mermaid parse error handled internally:", err, hash);
        };

        // Strip markdown code block wrappers more aggressively
        let cleanContent = content.trim();
        
        // Remove markdown delimiters if they exist (sometimes the backend sends full markdown blocks)
        if (cleanContent.startsWith("```")) {
           // Regex to match ```mermaid\nCONTENT\n``` or ```\nCONTENT\n```
           const match = cleanContent.match(/^```(?:mermaid)?\s*([\s\S]*?)\s*```$/i);
           if (match) {
             cleanContent = match[1];
           } else {
             // Fallback: strip any lines starting with ```
             cleanContent = cleanContent.split("\n")
               .filter(line => !line.trim().startsWith("```"))
               .join("\n");
           }
        }
        
        cleanContent = cleanContent.trim();

        if (!cleanContent) {
          setStatus("error");
          setErrorMsg("Diagram content is empty after cleaning.");
          return;
        }

        // Check syntax first to get a better error message
        try {
          const isValid = await mermaid.parse(cleanContent);
          if (!isValid) {
            throw new Error("Invalid Mermaid syntax");
          }
        } catch (parseErr: any) {
          if (!cancelled) {
            setStatus("error");
            setErrorMsg(parseErr?.message || "Syntax error in diagram.");
            return;
          }
        }

        // Generate a unique ID for this specific render to avoid DOM collisions
        const renderId = `${idRef.current}-${Date.now()}`;
        const { svg } = await mermaid.render(renderId, cleanContent);

        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg;
          // Make SVG responsive and take natural height
          const svgEl = containerRef.current.querySelector("svg");
          if (svgEl) {
            svgEl.style.maxWidth = "100%";
            svgEl.style.height = "auto";
            svgEl.style.display = "block";
            svgEl.style.margin = "0 auto";
            // Remove any fixed height constraints from the SVG
            svgEl.removeAttribute("height");
            svgEl.removeAttribute("width");
          }
          setStatus("rendered");
        }
      } catch (err) {
        if (!cancelled) {
          setStatus("error");
          setErrorMsg(err instanceof Error ? err.message : "Failed to render diagram.");
        }
      }
    };

    render();

    return () => {
      cancelled = true;
    };
  }, [content]);

  if (status === "error") {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20">
          <AlertCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-red-400">Mermaid Syntax Error</p>
            {errorMsg && (
              <pre className="text-xs text-red-300/80 mt-1.5 font-mono bg-black/50 p-2 rounded overflow-auto whitespace-pre-wrap">
                {errorMsg}
              </pre>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              The diagram below has syntax errors. Please check the Mermaid documentation for valid syntax.
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border)] overflow-hidden">
          <div className="px-4 py-2 bg-[var(--muted)] border-b border-[var(--border)] flex items-center justify-between">
            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Source Code</span>
          </div>
          <CodePreview content={content} language="mermaid" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Zoom controls */}
      {status === "rendered" && (
        <div className="flex items-center gap-2 justify-end">
          <span className="text-xs font-mono text-muted-foreground">{Math.round(scale * 100)}%</span>
          <button
            onClick={() => setScale((s) => Math.max(0.25, s - 0.15))}
            className="p-1.5 rounded-md text-muted-foreground hover:text-[var(--teal)] hover:bg-[var(--teal)]/10 transition-colors"
            aria-label="Zoom out"
          >
            <ZoomOut size={14} />
          </button>
          <button
            onClick={() => setScale((s) => Math.min(3, s + 0.15))}
            className="p-1.5 rounded-md text-muted-foreground hover:text-[var(--teal)] hover:bg-[var(--teal)]/10 transition-colors"
            aria-label="Zoom in"
          >
            <ZoomIn size={14} />
          </button>
          <button
            onClick={() => setScale(1)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-[var(--teal)] hover:bg-[var(--teal)]/10 transition-colors"
            aria-label="Reset zoom"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      )}

      {/* Diagram canvas */}
      <div className="relative rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-auto"
           style={{ minHeight: "300px" }}>
        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={24} className="animate-spin text-[var(--teal)]" />
              <span className="text-xs text-muted-foreground font-mono">Rendering diagram…</span>
            </div>
          </div>
        )}
        <div
          ref={containerRef}
          className="flex items-center justify-center p-6 min-h-[300px] transition-transform duration-200"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top center",
          }}
        />
      </div>
    </div>
  );
}
