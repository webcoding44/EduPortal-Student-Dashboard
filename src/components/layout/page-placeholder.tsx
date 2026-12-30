import type { LucideIcon } from "lucide-react";

export function PagePlaceholder({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <section className="space-y-5">
      <header className="flex items-center gap-3 px-1 py-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
          <Icon className="size-5" strokeWidth={2} />
        </span>
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-muted uppercase">EduPortal</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">{title}</h1>
        </div>
      </header>

      <div className="card overflow-hidden p-6 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">
            Student workspace
          </p>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Your student workspace
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-line bg-[#f7f8fc] px-4 py-3 text-[13px] font-medium text-ink/75">
            <span className="size-2 rounded-full bg-brand" />
            This page is ready for its next implementation phase.
          </div>
        </div>
      </div>
    </section>
  );
}
