import { memo } from "react";
import { Plus } from "lucide-react";

import { Template } from "@/types";
import { DEFAULT_MARGIN, PAGE_SIZES } from "@/constant";
import { Skeleton } from "@/components/ui/skeleton";

const { width, height } = PAGE_SIZES.letter;

/** The template itself, drawn small. The SVG scales it to fit the card. */
const Preview = memo(function Preview({ html }: { html: string }) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="pointer-events-none absolute inset-0 size-full"
    >
      <foreignObject width={width} height={height}>
        <div
          className="tiptap template-preview text-base"
          style={{ padding: DEFAULT_MARGIN }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </foreignObject>
    </svg>
  );
});

interface TemplateCardProps {
  template: Template;
  disabled: boolean;
  isCreating: boolean;
  onSelect: (template: Template) => void;
}

const TemplateCard = ({
  template,
  disabled,
  isCreating,
  onSelect,
}: TemplateCardProps) => {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(template)}
      className="group block w-full cursor-pointer rounded-md p-0.5 text-left outline-none disabled:cursor-default disabled:opacity-60"
    >
      <span
        aria-hidden="true"
        className="relative flex aspect-[17/22] items-center justify-center overflow-hidden rounded-md border bg-white transition-colors group-enabled:group-hover:border-primary group-focus-visible:border-primary group-focus-visible:ring-2 group-focus-visible:ring-primary"
      >
        {template.initialContent ? (
          <Preview html={template.initialContent} />
        ) : (
          <Plus className="size-12 stroke-[1.5] text-primary" />
        )}
        {isCreating && <Skeleton className="absolute inset-0 rounded-none" />}
      </span>
      {isCreating && (
        <span role="status" className="sr-only">
          Creating document
        </span>
      )}
      <span
        title={template.label}
        className="mt-2 block truncate text-sm font-medium"
      >
        {template.label}
      </span>
    </button>
  );
};

export default TemplateCard;
