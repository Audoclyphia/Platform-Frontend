"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, AlertTriangle } from "lucide-react";

interface DeleteProjectDialogProps {
  projectName: string;
  isDeleting: boolean;
  onDelete: () => void;
}

export function DeleteProjectDialog({ projectName, isDeleting, onDelete }: DeleteProjectDialogProps) {
  const [confirmName, setConfirmName] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const isMatch = confirmName === projectName;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger render={<Button variant="destructive" className="bg-red-600 hover:bg-red-700 text-white font-medium" />}>
        Delete Project
      </DialogTrigger>
      <DialogContent className="bg-[var(--card)] border border-red-500/20 sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-500">
            <AlertTriangle className="w-5 h-5" />
            Delete Project
          </DialogTitle>
          <DialogDescription className="pt-2 text-[var(--foreground)] opacity-90">
            This action cannot be undone. This will permanently delete the <strong>{projectName}</strong> project and remove all associated documentation and configurations.
          </DialogDescription>
        </DialogHeader>
        
        <div className="my-4 space-y-3">
          <p className="text-sm text-muted-foreground">
            Please type <strong>{projectName}</strong> to confirm.
          </p>
          <Input 
            value={confirmName}
            onChange={(e) => setConfirmName(e.target.value)}
            placeholder={projectName}
            className="bg-[var(--input)] border-[var(--border)] focus-visible:ring-red-500/30"
          />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="ghost" onClick={() => { setConfirmName(""); setIsOpen(false); }}>Cancel</Button>
          <Button 
            variant="destructive"
            onClick={(e) => {
              e.preventDefault();
              if (isMatch) {
                onDelete();
              }
            }}
            disabled={!isMatch || isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 font-medium"
          >
            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            I understand, delete this project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
