import { cn } from "@/lib/utils";

interface CollaboratorProps {
  name: string;
  className: string;
}

const Collaborator = ({ name, className }: CollaboratorProps) => (
  <span className="relative inline-block h-[1.2em] w-0 align-text-bottom">
    <span className={cn("absolute inset-y-0 left-0 w-0.5", className)} />
    <span
      className={cn(
        "absolute bottom-full left-0 whitespace-nowrap rounded-sm rounded-bl-none px-1.5 py-0.5 text-[11px] font-medium leading-none",
        className
      )}
    >
      {name}
    </span>
  </span>
);

/** Decorative picture of a shared Quill document: two cursors and a comment. */
const DocumentPreview = () => {
  return (
    <div aria-hidden="true" className="relative max-w-lg select-none pb-12 pr-10">
      <div className="rounded-sm bg-white px-9 pt-8 pb-14 text-slate-700">
        <p className="text-xl font-semibold text-brand-navy">
          Project proposal
        </p>
        <p className="mt-4 text-sm leading-8">
          We open in spring
          <Collaborator name="Maya" className="bg-brand-pink text-white" /> and{" "}
          <span className="bg-amber-200 px-0.5">the budget is ready</span>
          <Collaborator name="Arjun" className="bg-brand-cyan text-brand-navy" />
        </p>
      </div>
      <div className="absolute bottom-0 right-0 w-44 rounded-md border border-slate-200 bg-white p-3.5 text-slate-700">
        <p className="text-xs font-semibold text-brand-navy">Arjun</p>
        <p className="mt-1 text-xs leading-5">
          <span className="font-medium text-blue-700">@Maya</span> looks good!
        </p>
      </div>
    </div>
  );
};

export default DocumentPreview;
