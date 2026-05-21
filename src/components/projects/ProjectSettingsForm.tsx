"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { useUpdateProject } from "@/hooks";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

// Define the schema for the project settings
const projectSettingsSchema = z.object({
  name: z.string().min(1, "Project name is required").max(255, "Project name must be 255 characters or fewer"),
  description: z.string().optional(),
  publicUrlSlug: z
    .string()
    .max(100, "Public URL slug must be 100 characters or fewer")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Public URL slug must contain only lowercase letters, numbers, and hyphens",
    })
    .optional()
    .or(z.literal("")),
  isPublic: z.boolean(),
});

type ProjectSettingsValues = z.infer<typeof projectSettingsSchema>;

interface ProjectSettingsFormProps {
  project: Project;
}

export function ProjectSettingsForm({ project }: ProjectSettingsFormProps) {
  const { mutate: updateProject, isPending: isUpdating } = useUpdateProject(project.id);

  const form = useForm<ProjectSettingsValues>({
    resolver: zodResolver(projectSettingsSchema),
    defaultValues: {
      name: project.name,
      description: project.description || "",
      publicUrlSlug: project.publicUrlSlug || "",
      isPublic: project.isPublic,
    },
  });

  // Re-sync form if project data updates from query
  useEffect(() => {
    form.reset({
      name: project.name,
      description: project.description || "",
      publicUrlSlug: project.publicUrlSlug || "",
      isPublic: project.isPublic,
    });
  }, [project, form]);

  const onSubmit = (data: ProjectSettingsValues) => {
    // Omit slug when project is private to avoid sending empty value
    const payload = {
      name: data.name,
      description: data.description || undefined,
      isPublic: data.isPublic,
      ...(data.isPublic ? { publicUrlSlug: data.publicUrlSlug || undefined } : {}),
    };
    updateProject(payload);
  };

  const { register, handleSubmit, watch, setValue, formState: { errors } } = form;
const isPublicValue = watch("isPublic");
// Clear slug when project is set to private
useEffect(() => {
  if (!isPublicValue) {
    setValue('publicUrlSlug', '', { shouldValidate: false });
  }
}, [isPublicValue, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 animate-in fade-in duration-300">
      <Card className="border-[var(--border)] bg-[var(--card)]">
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Update your project details and visibility.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Project Name <span className="text-red-500">*</span></Label>
            <Input
              id="name"
              placeholder="e.g. Acme API Docs"
              {...register("name")}
              className={cn("bg-[var(--input)] border-[var(--border)]", errors.name && "border-red-500 focus-visible:ring-red-500")}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Brief description of your project..."
              {...register("description")}
              className={cn("bg-[var(--input)] border-[var(--border)]", errors.description && "border-red-500 focus-visible:ring-red-500")}
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="slug">Public URL Slug</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-[var(--border)] bg-[var(--muted)] text-muted-foreground text-sm">
                  audoclyphia.com/
                </span>
                <Input
                  id="slug"
                  placeholder="acme-api"
                  {...register("publicUrlSlug")}
                  disabled={!isPublicValue}
                  className={cn(
                    "rounded-l-none bg-[var(--input)] border-[var(--border)]",
                    !isPublicValue && "bg-[var(--muted)] cursor-not-allowed",
                    errors.publicUrlSlug && "border-red-500 focus-visible:ring-red-500"
                  )}
                />
              </div>
              {errors.publicUrlSlug && <p className="text-sm text-red-500">{errors.publicUrlSlug.message}</p>}
            </div>
            
            <div className="flex items-center space-x-2 pt-8">
              <Switch
                id="public"
                checked={isPublicValue}
                onCheckedChange={(checked) => setValue("isPublic", checked, { shouldValidate: true })}
              />
              <Label htmlFor="public" className="font-normal cursor-pointer">
                Make project public
              </Label>
            </div>
          </div>
        </CardContent>
        <CardFooter className="bg-[var(--muted)]/20 border-t border-[var(--border)] p-6 flex justify-end">
          <Button type="submit" disabled={isUpdating} className="bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)]">
            {isUpdating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save Changes
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
