import { cn } from "@/lib/cn";

const fieldClasses =
  "rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-base text-zinc-900 " +
  "shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] outline-none transition-colors duration-200 " +
  "placeholder:text-zinc-400 focus-visible:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-900/10";

export function Field({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-700">
      {label}
      <input {...props} className={cn(fieldClasses, className)} />
    </label>
  );
}

export function TextAreaField({
  label,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-700">
      {label}
      <textarea {...props} className={cn(fieldClasses, "resize-none", className)} />
    </label>
  );
}
