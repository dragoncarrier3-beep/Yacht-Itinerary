import { AlertCircle, Inbox } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: "inbox" | "alert";
}

export function EmptyState({
  title,
  description,
  icon = "inbox",
}: EmptyStateProps) {
  const Icon = icon === "alert" ? AlertCircle : Inbox;
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-navy-700 bg-navy-900/50 px-6 py-12 text-center">
      <Icon className="mb-3 h-10 w-10 text-navy-600" />
      <h3 className="text-lg font-medium text-navy-200">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-navy-400">{description}</p>
      )}
    </div>
  );
}
