import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FullScreenLoaderProps {
  message?: string;
  description?: string;
  className?: string;
}

export function FullScreenLoader({ 
  message = "Loading...", 
  description,
  className 
}: FullScreenLoaderProps) {
  return (
    <div className={cn("fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-300", className)}>
      <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-[var(--shadow-card)] max-w-sm w-full mx-4">
        <Loader2 className="h-10 w-10 animate-spin text-[var(--teal)]" />
        <div className="space-y-1">
          <h3 className="font-serif text-lg font-medium text-foreground">{message}</h3>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}
