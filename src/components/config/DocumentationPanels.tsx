"use client";

import { useState } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  ReadmeConfig, 
  ReadmeAudience, 
  ReadmeGoal, 
  ReadmeVerbosity, 
  ReadmeTone, 
  ALL_README_SECTIONS,
  CustomMarkdownConfig,
  UmlDiagramConfig,
  CommentsConfig,
  ChangelogConfig,
  ApiConfig,
  CommentStyle,
  CommentVerbosity,
  ChangelogFormat,
  ApiOutputFormat
} from "@/lib/config-defaults";
import { cn } from "@/lib/utils";
import { Plus, Trash2, Info, Sparkles, Wand2, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const selectTriggerClass = "w-full min-w-0 bg-[var(--muted)]/30 border-[var(--border)]";
const selectTriggerCompactClass = "w-full min-w-0 h-8 text-xs bg-[var(--card)] border-[var(--border)]";
const selectTriggerGhostClass = "w-[120px] min-w-0 bg-transparent border-[var(--border)]";
const selectValueClass = "truncate";

// ── README Panel ─────────────────────────────────────────────────────────────

export function ReadmeConfigPanel({ 
  value, 
  onChange 
}: { 
  value: ReadmeConfig, 
  onChange: (v: ReadmeConfig) => void 
}) {
  const manualMarkdowns = value.custom_markdowns || (value as any).customMarkdowns || (value as any).custom_markdown || (value as any).markdowns;
  const isManualMode = Array.isArray(manualMarkdowns);
  const [savedMarkdowns, setSavedMarkdowns] = useState<CustomMarkdownConfig[]>(isManualMode ? manualMarkdowns : []);

  const toggleMode = (manual: boolean) => {
    if (manual) {
      onChange({ ...value, custom_markdowns: savedMarkdowns.length ? savedMarkdowns : [] });
    } else {
      if (value.custom_markdowns) {
        setSavedMarkdowns(value.custom_markdowns);
      }
      const { custom_markdowns, ...rest } = value;
      onChange(rest);
    }
  };

  const markdownsToRender = isManualMode ? manualMarkdowns : savedMarkdowns;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <Card className="border-[var(--border)] bg-[var(--card)] shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">README Strategy</CardTitle>
          <CardDescription>How the primary project documentation is generated.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8 pt-4">
          
          {/* Global README Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-widest text-muted-foreground">Target Audience</Label>
                {(() => {
                  const audienceLabels: Record<string, string> = { users: "End Users", developers: "Developers (API focus)", contributors: "Contributors", internal: "Internal Team" };
                  const a = value.audience || "developers";
                  return (
                    <Select value={a} onValueChange={(v) => v && onChange({ ...value, audience: v as ReadmeAudience })}>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue className={selectValueClass} displayValue={audienceLabels[a]} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="users">End Users</SelectItem>
                        <SelectItem value="developers">Developers (API focus)</SelectItem>
                        <SelectItem value="contributors">Contributors</SelectItem>
                        <SelectItem value="internal">Internal Team</SelectItem>
                      </SelectContent>
                    </Select>
                  );
                })()}
              </div>

              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-widest text-muted-foreground">Primary Goal</Label>
                {(() => {
                  const goalLabels: Record<string, string> = { get_started_fast: "Get Started Fast", api_reference: "API Reference", contribution_focused: "How to Contribute", architecture_overview: "Architecture Deep-dive" };
                  const g = value.goal || "get_started_fast";
                  return (
                    <Select value={g} onValueChange={(v) => v && onChange({ ...value, goal: v as ReadmeGoal })}>
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue className={selectValueClass} displayValue={goalLabels[g]} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="get_started_fast">Get Started Fast</SelectItem>
                        <SelectItem value="api_reference">API Reference</SelectItem>
                        <SelectItem value="contribution_focused">How to Contribute</SelectItem>
                        <SelectItem value="architecture_overview">Architecture Deep-dive</SelectItem>
                      </SelectContent>
                    </Select>
                  );
                })()}
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-widest text-muted-foreground">Tone & Style</Label>
                {(() => {
                  const toneLabels: Record<string, string> = { neutral: "Neutral", friendly: "Friendly", formal: "Formal" };
                  const verbosityLabels: Record<string, string> = { minimal: "Minimal", standard: "Standard", detailed: "Detailed" };
                  const t = value.tone || "neutral";
                  const vb = value.verbosity || "standard";
                  return (
                    <div className="grid grid-cols-2 gap-4">
                      <Select value={t} onValueChange={(v) => v && onChange({ ...value, tone: v as ReadmeTone })}>
                        <SelectTrigger className={selectTriggerClass}>
                          <SelectValue className={selectValueClass} displayValue={toneLabels[t]} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="neutral">Neutral</SelectItem>
                          <SelectItem value="friendly">Friendly</SelectItem>
                          <SelectItem value="formal">Formal</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={vb} onValueChange={(v) => v && onChange({ ...value, verbosity: v as ReadmeVerbosity })}>
                        <SelectTrigger className={selectTriggerClass}>
                          <SelectValue className={selectValueClass} displayValue={verbosityLabels[vb]} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="minimal">Minimal</SelectItem>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="detailed">Detailed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  );
                })()}
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border border-[var(--border)] bg-[var(--muted)]/20">
                <div className="space-y-1">
                  <Label className="text-sm">Badges Policy</Label>
                  <p className="text-[10px] text-muted-foreground">Include build/license badges.</p>
                </div>
                <Switch 
                  checked={!!value.include_badges} 
                  onCheckedChange={(v) => onChange({ ...value, include_badges: v })} 
                />
              </div>
            </div>
          </div>

          {/* Section Selection (Always shown as global baseline) */}
          <div className="pt-6 border-t border-[var(--border)]/50">
            <Label className="text-xs uppercase tracking-widest text-muted-foreground mb-4 block">Included Sections</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {ALL_README_SECTIONS.map((section) => {
                const isSelected = value.sections?.includes(section);
                return (
                  <div 
                    key={section}
                    onClick={() => {
                      const current = value.sections || [];
                      const next = isSelected 
                        ? current.filter(s => s !== section)
                        : [...current, section];
                      onChange({ ...value, sections: next });
                    }}
                    className={cn(
                      "px-3 py-2 rounded-md border text-[11px] font-mono transition-all",
                      isSelected 
                        ? "bg-[var(--teal)]/10 border-[var(--teal)]/30 text-[var(--teal)]" 
                        : "bg-transparent border-[var(--border)] text-muted-foreground hover:border-muted-foreground/30"
                    )}
                  >
                    {section.replace(/_/g, ' ')}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Generation Mode Toggle */}
          <div className="pt-6 border-t border-[var(--border)]/50">
            <Label className="text-xs uppercase tracking-widest text-muted-foreground mb-3 block">Generation Mode</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => toggleMode(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all duration-200 text-left",
                  !isManualMode
                    ? "border-[var(--teal)] bg-[var(--teal)]/8 text-[var(--teal)]"
                    : "border-[var(--border)] bg-transparent text-muted-foreground hover:border-muted-foreground/30 hover:text-foreground"
                )}
              >
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", !isManualMode ? "bg-[var(--teal)]/15" : "bg-[var(--muted)]/50")}>
                  <Wand2 size={15} />
                </div>
                <div>
                  <p className="text-xs font-semibold leading-tight">Autodetect</p>
                  <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">AI decides what to generate</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => toggleMode(true)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all duration-200 text-left",
                  isManualMode
                    ? "border-[var(--teal)] bg-[var(--teal)]/8 text-[var(--teal)]"
                    : "border-[var(--border)] bg-transparent text-muted-foreground hover:border-muted-foreground/30 hover:text-foreground"
                )}
              >
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", isManualMode ? "bg-[var(--teal)]/15" : "bg-[var(--muted)]/50")}>
                  <Settings2 size={15} />
                </div>
                <div>
                  <p className="text-xs font-semibold leading-tight">Manual</p>
                  <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">Define each output file</p>
                </div>
              </button>
            </div>
          </div>

          {/* Manual mode: File Definitions */}
          <div className={cn("pt-8 border-t border-[var(--border)] space-y-6 transition-all duration-300", !isManualMode && "opacity-50 pointer-events-none")}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg">Custom Markdown Outputs</h3>
                <p className="text-xs text-muted-foreground">Explicitly define which files to generate.</p>
              </div>
              <Button 
                type="button"
                variant="outline" 
                size="sm" 
                className="h-8 border-dashed"
                onClick={() => onChange({ 
                  ...value, 
                  custom_markdowns: [...(manualMarkdowns || []), { path: "docs/NEW.md", title: "New Document" }] 
                })}
              >
                <Plus size={14} className="mr-1" /> Add File
              </Button>
            </div>

            <div className="space-y-4">
              {markdownsToRender.map((file, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--muted)]/10 flex flex-col gap-4 relative overflow-hidden">
                  <button 
                    type="button"
                    onClick={() => {
                      const next = [...(manualMarkdowns || [])];
                      next.splice(idx, 1);
                      onChange({ ...value, custom_markdowns: next });
                    }}
                    className="absolute top-4 right-4 text-muted-foreground hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-mono">File Path</Label>
                      <Input 
                        value={file.path} 
                        onChange={(e) => {
                          const next = [...(manualMarkdowns || [])];
                          next[idx] = { ...file, path: e.target.value };
                          onChange({ ...value, custom_markdowns: next });
                        }}
                        className="h-8 text-xs bg-[var(--card)]"
                      />
                    </div>
                    <div className="space-y-2 pr-8">
                      <Label className="text-[10px] uppercase font-mono">Display Title</Label>
                      <Input 
                        value={file.title || ""} 
                        onChange={(e) => {
                          const next = [...(manualMarkdowns || [])];
                          next[idx] = { ...file, title: e.target.value };
                          onChange({ ...value, custom_markdowns: next });
                        }}
                        className="h-8 text-xs bg-[var(--card)]"
                      />
                    </div>
                  </div>
                </div>
              ))}
              {markdownsToRender.length === 0 && (
                <div className="text-center py-12 border border-dashed rounded-xl border-[var(--border)] text-muted-foreground text-sm">
                  No custom files defined. Add one to begin manual configuration.
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ── UML Panel ─────────────────────────────────────────────────────────────

export function UmlConfigPanel({ 
  value, 
  onChange 
}: { 
  value: UmlDiagramConfig[] | null, 
  onChange: (v: UmlDiagramConfig[] | null) => void 
}) {
  const isAutodetect = value === null;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <Card className="border-[var(--border)] bg-[var(--card)] shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div className="space-y-1">
            <CardTitle className="text-xl">Architecture Diagrams</CardTitle>
            <CardDescription>Mermaid/PlantUML generation settings.</CardDescription>
          </div>
          <div className="flex items-center gap-3 bg-[var(--muted)]/50 p-1 rounded-lg border border-[var(--border)]">
            <button
              type="button"
              onClick={() => onChange(null)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2",
                isAutodetect ? "bg-[var(--teal)] text-[var(--primary-foreground)] shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Sparkles size={12} /> Smart Autodetect
            </button>
            <button
              type="button"
              onClick={() => onChange([])}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2",
                !isAutodetect ? "bg-[var(--teal)] text-[var(--primary-foreground)] shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Manual
            </button>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {isAutodetect ? (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[var(--teal)]/5 flex items-center justify-center border border-[var(--teal)]/20">
                <Sparkles size={32} className="text-[var(--teal)]" />
              </div>
              <div className="space-y-2 max-w-sm">
                <h3 className="font-serif text-lg">AI-Powered Autodetection</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Our system will analyze your code architecture and automatically decide which diagrams (Class, Sequence, or Architecture) provide the most value.
                </p>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono bg-[var(--muted)]/50 px-3 py-1 rounded-full">
                <Info size={12} /> Defaults to Mermaid syntax
              </div>
            </div>
          ) : (
            <div className="space-y-6 py-4">
               <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg">Defined Diagrams</h3>
                <Button 
                  type="button"
                  variant="outline" 
                  size="sm" 
                  className="h-8 border-dashed"
                  onClick={() => onChange([...(value || []), { type: "architecture", title: "System Architecture" }])}
                >
                  <Plus size={14} className="mr-1" /> Add Diagram
                </Button>
              </div>
              
              <div className="space-y-4">
                {(value || []).map((diagram, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--muted)]/10 grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
                    <button 
                      type="button"
                      onClick={() => {
                        const next = [...(value || [])];
                        next.splice(idx, 1);
                        onChange(next);
                      }}
                      className="absolute top-4 right-4 text-muted-foreground hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>

                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-mono">Type</Label>
                      {(() => {
                        const typeLabels: Record<string, string> = { class: "Class Diagram", sequence: "Sequence Diagram", architecture: "Architecture" };
                        return (
                          <Select 
                            value={diagram.type} 
                            onValueChange={(v) => {
                              if (v) {
                                const next = [...(value || [])];
                                next[idx] = { ...diagram, type: v as any };
                                onChange(next);
                              }
                            }}
                          >
                            <SelectTrigger className={selectTriggerCompactClass}>
                              <SelectValue className={selectValueClass} placeholder={typeLabels[diagram.type]} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="class">Class Diagram</SelectItem>
                              <SelectItem value="sequence">Sequence Diagram</SelectItem>
                              <SelectItem value="architecture">Architecture</SelectItem>
                            </SelectContent>
                          </Select>
                        );
                      })()}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-mono">Title</Label>
                      <Input 
                        value={diagram.title} 
                        onChange={(e) => {
                          const next = [...(value || [])];
                          next[idx] = { ...diagram, title: e.target.value };
                          onChange(next);
                        }}
                        className="h-8 text-xs bg-[var(--card)]"
                      />
                    </div>

                    <div className="space-y-2 flex items-end pb-1 pr-8">
                      <div className="flex items-center gap-2">
                        <Switch 
                          checked={diagram.include_in_readme} 
                          onCheckedChange={(v) => {
                            const next = [...(value || [])];
                            next[idx] = { ...diagram, include_in_readme: v };
                            onChange(next);
                          }}
                        />
                        <Label className="text-xs font-normal">Embed in README</Label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ── COMMENTS Panel ─────────────────────────────────────────────────────────────

export function CommentsConfigPanel({ 
  value, 
  onChange 
}: { 
  value: CommentsConfig, 
  onChange: (v: CommentsConfig) => void 
}) {
  return (
    <Card className="border-[var(--border)] bg-[var(--card)] shadow-sm animate-in fade-in duration-300">
      <CardHeader>
        <CardTitle className="text-xl">Code Comments</CardTitle>
        <CardDescription>Rules for AI docstrings and internal explanations.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-widest text-muted-foreground">Comment Style</Label>
{(() => {
              const styleLabels: Record<string, string> = { auto: "Auto (Language Default)", docstring: "Docstrings (JSDoc/PyDoc)", inline: "Inline Comments", block: "Block Comments" };
              const cs = value.comment_style || "auto";
              return (
                <Select value={cs} onValueChange={(v) => v && onChange({ ...value, comment_style: v as CommentStyle })}>
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue className={selectValueClass} displayValue={styleLabels[cs]} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto (Language Default)</SelectItem>
                    <SelectItem value="docstring">Docstrings (JSDoc/PyDoc)</SelectItem>
                    <SelectItem value="inline">Inline Comments</SelectItem>
                    <SelectItem value="block">Block Comments</SelectItem>
                  </SelectContent>
                </Select>
              );
            })()}
          </div>
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-widest text-muted-foreground">Verbosity</Label>
{(() => {
              const verbLabels: Record<string, string> = { minimal: "Minimal (Essentials Only)", standard: "Standard", detailed: "Detailed (Explain Why)" };
              const cv = value.verbosity || "standard";
              return (
                <Select value={cv} onValueChange={(v) => v && onChange({ ...value, verbosity: v as CommentVerbosity })}>
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue className={selectValueClass} displayValue={verbLabels[cv]} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="minimal">Minimal (Essentials Only)</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="detailed">Detailed (Explain Why)</SelectItem>
                  </SelectContent>
                </Select>
              );
            })()}
          </div>
        </div>

        <div className="flex items-center justify-between p-4 rounded-lg border border-[var(--border)] bg-blue-500/5">
          <div className="space-y-1">
            <Label className="text-sm">Public API Only</Label>
            <p className="text-[10px] text-muted-foreground italic">Only document exported functions, classes, and types.</p>
          </div>
          <Switch 
            checked={value.comment_public_only} 
            onCheckedChange={(v) => onChange({ ...value, comment_public_only: v })} 
          />
        </div>
      </CardContent>
    </Card>
  );
}

// ── CHANGELOG Panel ─────────────────────────────────────────────────────────────

export function ChangelogConfigPanel({ 
  value, 
  onChange 
}: { 
  value: ChangelogConfig, 
  onChange: (v: ChangelogConfig) => void 
}) {
  return (
    <Card className="border-[var(--border)] bg-[var(--card)] shadow-sm animate-in fade-in duration-300">
      <CardHeader>
        <CardTitle className="text-xl">Changelog Strategy</CardTitle>
        <CardDescription>Configure versioning and change tracking.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-widest text-muted-foreground">Format Style</Label>
{(() => {
          const fmtLabels: Record<string, string> = { keepachangelog: "Keep a Changelog", conventional: "Conventional Commits", simple: "Simple Markdown List" };
          const fs = value.format_style || "keepachangelog";
          return (
            <Select value={fs} onValueChange={(v) => v && onChange({ ...value, format_style: v as ChangelogFormat })}>
              <SelectTrigger className="w-full max-w-sm min-w-0 bg-[var(--muted)]/30 border-[var(--border)]">
                <SelectValue className={selectValueClass} displayValue={fmtLabels[fs]} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="keepachangelog">Keep a Changelog</SelectItem>
                <SelectItem value="conventional">Conventional Commits</SelectItem>
                <SelectItem value="simple">Simple Markdown List</SelectItem>
              </SelectContent>
            </Select>
          );
        })()}
        </div>
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-widest text-muted-foreground">Current Version Override</Label>
          <Input 
            value={value.version || "Unreleased"} 
            onChange={(e) => onChange({ ...value, version: e.target.value })}
            className="bg-[var(--muted)]/30 border-[var(--border)] max-w-sm"
          />
        </div>
      </CardContent>
    </Card>
  );
}

// ── API Panel ─────────────────────────────────────────────────────────────

export function ApiConfigPanel({ 
  value, 
  onChange 
}: { 
  value: ApiConfig, 
  onChange: (v: ApiConfig) => void 
}) {
  return (
    <Card className="border-[var(--border)] bg-[var(--card)] shadow-sm animate-in fade-in duration-300">
      <CardHeader>
        <CardTitle className="text-xl">API Reference</CardTitle>
        <CardDescription>Technical reference generation settings.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-widest text-muted-foreground">Output Format</Label>
{(() => {
          const fmtLabels: Record<string, string> = { openapi_yaml: "OpenAPI (YAML)", openapi_json: "OpenAPI (JSON)", markdown: "Markdown Reference" };
          const of_ = value.output_format || "openapi_yaml";
          return (
            <Select value={of_} onValueChange={(v) => v && onChange({ ...value, output_format: v as ApiOutputFormat })}>
              <SelectTrigger className="w-full max-w-sm min-w-0 bg-[var(--muted)]/30 border-[var(--border)]">
                <SelectValue className={selectValueClass} displayValue={fmtLabels[of_]} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openapi_yaml">OpenAPI (YAML)</SelectItem>
                <SelectItem value="openapi_json">OpenAPI (JSON)</SelectItem>
                <SelectItem value="markdown">Markdown Reference</SelectItem>
              </SelectContent>
            </Select>
          );
        })()}
        </div>
      </CardContent>
    </Card>
  );
}