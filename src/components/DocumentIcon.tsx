import { Anchor, FileText, Image, File } from "lucide-react";
import type { DocumentType } from "@/lib/types";
import { DOCUMENT_TYPE_LABELS } from "@/lib/types";

const ICONS: Record<DocumentType, typeof FileText> = {
  pdf: FileText,
  docx: File,
  markdown: FileText,
  image: Image,
  note: FileText,
};

interface DocumentIconProps {
  type: DocumentType;
  className?: string;
}

export function DocumentIcon({ type, className = "h-4 w-4" }: DocumentIconProps) {
  const Icon = ICONS[type] ?? Anchor;
  return <Icon className={className} aria-label={DOCUMENT_TYPE_LABELS[type]} />;
}
