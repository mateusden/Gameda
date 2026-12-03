import type { ReactNode } from "react";
import Link from "next/link";

export interface LegalSection {
  title: string;
  content: ReactNode;
}

export default function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro?: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <article className="mx-auto max-w-6xl pb-16">
      <header className="relative overflow-hidden border-b border-gameda-brown/25 pb-8 pt-3 sm:pb-10">
        <div className="absolute right-0 top-0 hidden h-full w-[30%] bg-gameda-sage/45 md:block" />
        <div className="absolute right-8 top-5 hidden h-28 w-28 rotate-12 border border-gameda-primary/25 md:block" />
        <div className="relative max-w-3xl">
          <p className="gameda-kicker flex items-center gap-2">
            <span className="h-2 w-2 bg-gameda-accent" />
            Gameda / Informações legais
          </p>
          <h1 className="gameda-display mt-4 max-w-2xl text-4xl text-gameda-text sm:text-5xl">
            {title}<span className="text-gameda-accent">.</span>
          </h1>
          {intro && (
            <div className="mt-5 max-w-2xl space-y-3 text-base leading-relaxed text-gameda-text sm:text-lg">
              {intro}
            </div>
          )}
          <p className="mt-5 text-xs font-medium uppercase tracking-[0.12em] text-gameda-muted">
            Última atualização: {updated}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-10 pt-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <aside className="h-fit lg:sticky lg:top-28">
          <details className="border border-gameda-border bg-gameda-surface p-4 lg:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-gameda-text">
              Índice do documento
            </summary>
            <nav aria-label="Índice do documento" className="mt-4 space-y-2 border-l-2 border-gameda-border pl-3">
              {sections.map((section, index) => (
                <Link
                  key={section.title}
                  href={`#legal-section-${index + 1}`}
                  className="block text-sm leading-snug text-gameda-muted transition-colors hover:text-gameda-primary"
                >
                  <span className="mr-2 font-semibold text-gameda-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </Link>
              ))}
            </nav>
          </details>
          <div className="hidden border-l-2 border-gameda-border pl-4 lg:block">
            <p className="gameda-kicker mb-3">Nesta página</p>
            <nav aria-label="Índice do documento" className="space-y-2">
              {sections.map((section, index) => (
                <Link
                  key={section.title}
                  href={`#legal-section-${index + 1}`}
                  className="block text-sm leading-snug text-gameda-muted transition-colors hover:text-gameda-primary"
                >
                  <span className="mr-2 font-semibold text-gameda-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </Link>
              ))}
            </nav>
            <div className="mt-8 border-t border-gameda-border pt-4">
              <p className="text-xs leading-relaxed text-gameda-muted">
                Este documento faz parte das informações oficiais do Gameda.
              </p>
              <div className="mt-3 flex flex-col gap-2 text-xs font-semibold">
                <Link href="/termos" className="text-gameda-primary hover:text-gameda-primary-dark">
                  Termos de Uso
                </Link>
                <Link href="/privacidade" className="text-gameda-primary hover:text-gameda-primary-dark">
                  Política de Privacidade
                </Link>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0 divide-y divide-gameda-border">
          {sections.map((section, index) => (
            <section
              key={section.title}
              id={`legal-section-${index + 1}`}
              className="scroll-mt-28 py-7 first:pt-0 last:pb-0"
            >
              <div className="grid gap-3 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-5">
                <span className="gameda-display text-2xl text-gameda-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold tracking-tight text-gameda-text sm:text-2xl">
                    {section.title}
                  </h2>
                  <div className="mt-4 space-y-4 text-sm leading-7 text-gameda-text sm:text-base [&_a]:font-semibold [&_a]:text-gameda-primary [&_a]:underline [&_a]:decoration-gameda-primary/30 [&_a]:underline-offset-4 [&_a:hover]:text-gameda-primary-dark [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_p]:max-w-3xl [&_strong]:font-semibold [&_strong]:text-gameda-brown [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                    {section.content}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}