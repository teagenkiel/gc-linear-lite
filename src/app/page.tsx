import type { ReactNode } from "react";

interface PrioritySpecimen {
  key: string;
  label: string;
  title: string;
  points: number;
  cardClass: string;
  stripeClass: string;
  badgeClass: string;
}

interface StatusSpecimen {
  label: string;
  chipClass: string;
  dotClass: string;
}

interface SwatchSpecimen {
  name: string;
  role: string;
  swatchClass: string;
}

const FOUNDATION_SWATCHES: Array<SwatchSpecimen> = [
  {
    name: "canvas",
    role: "Workspace backdrop",
    swatchClass: "bg-canvas border border-border",
  },
  {
    name: "surface",
    role: "Sidebar, panels, cards",
    swatchClass: "bg-surface border border-border",
  },
  {
    name: "surface-muted",
    role: "Neutral fills, keycaps",
    swatchClass: "bg-surface-muted border border-border",
  },
  {
    name: "primary",
    role: "Commitment action",
    swatchClass: "bg-primary",
  },
  {
    name: "accent-soft",
    role: "Selection & active nav",
    swatchClass: "bg-accent-soft border border-accent-ink/20",
  },
  {
    name: "focus",
    role: "Keyboard focus ring",
    swatchClass: "bg-focus",
  },
];

const PRIORITY_SPECIMENS: Array<PrioritySpecimen> = [
  {
    key: "ENG-101",
    label: "Urgent",
    title: "Fix status transition rollback on failed save",
    points: 3,
    cardClass: "bg-priority-urgent-surface border-priority-urgent-accent/30",
    stripeClass: "bg-priority-urgent-accent",
    badgeClass: "bg-surface/80 text-priority-urgent-ink",
  },
  {
    key: "ENG-104",
    label: "High",
    title: "Build Team Home backlog grid axes",
    points: 5,
    cardClass: "bg-priority-high-surface border-priority-high-accent/30",
    stripeClass: "bg-priority-high-accent",
    badgeClass: "bg-surface/80 text-priority-high-ink",
  },
  {
    key: "ENG-109",
    label: "Medium",
    title: "Persist personal saved views in URL",
    points: 3,
    cardClass: "bg-priority-medium-surface border-priority-medium-accent/30",
    stripeClass: "bg-priority-medium-accent",
    badgeClass: "bg-surface/80 text-priority-medium-ink",
  },
  {
    key: "ENG-112",
    label: "Low",
    title: "Add keyboard shortcut cheat sheet overlay",
    points: 2,
    cardClass: "bg-priority-low-surface border-priority-low-accent/30",
    stripeClass: "bg-priority-low-accent",
    badgeClass: "bg-surface/80 text-priority-low-ink",
  },
  {
    key: "ENG-118",
    label: "None",
    title: "Document weekly velocity formula",
    points: 1,
    cardClass: "bg-priority-none-surface border-priority-none-accent/30",
    stripeClass: "bg-priority-none-accent",
    badgeClass: "bg-surface/80 text-priority-none-ink",
  },
];

const STATUS_SPECIMENS: Array<StatusSpecimen> = [
  {
    label: "Open",
    chipClass: "bg-status-open-surface text-status-open-ink",
    dotClass: "bg-status-open-accent",
  },
  {
    label: "In Progress",
    chipClass: "bg-status-in-progress-surface text-status-in-progress-ink",
    dotClass: "bg-status-in-progress-accent",
  },
  {
    label: "In Review",
    chipClass: "bg-status-in-review-surface text-status-in-review-ink",
    dotClass: "bg-status-in-review-accent",
  },
  {
    label: "Done",
    chipClass: "bg-status-done-surface text-status-done-ink",
    dotClass: "bg-status-done-accent",
  },
];

function SpectralMark(): ReactNode {
  return (
    <span
      aria-hidden="true"
      className="bg-primary inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md p-1.5"
    >
      <span className="flex h-full w-full items-end justify-between gap-0.5">
        <span className="bg-priority-urgent-accent h-full w-1 rounded-full" />
        <span className="bg-priority-high-accent h-4/5 w-1 rounded-full" />
        <span className="bg-priority-medium-accent h-3/5 w-1 rounded-full" />
        <span className="bg-priority-low-accent h-2/5 w-1 rounded-full" />
      </span>
    </span>
  );
}

export default function HomePage(): ReactNode {
  return (
    <main className="bg-canvas px-lg py-2xl md:px-xl min-h-screen">
      <div className="space-y-xl mx-auto max-w-5xl">
        <header className="gap-lg border-border pb-lg flex flex-wrap items-center justify-between border-b">
          <div className="space-y-xs">
            <div className="gap-sm flex items-center">
              <SpectralMark />
              <h1 className="text-headline-lg text-on-surface">Spectral</h1>
            </div>
            <p className="max-w-prose-max text-body-md text-text-secondary">
              Theme token specimen derived from{" "}
              <code className="text-mono-sm text-on-surface font-mono">
                DESIGN.md
              </code>
              . Workspace navigation and Team Home views come next in Chunk 1.
            </p>
          </div>
          <div className="gap-sm flex flex-wrap items-center">
            <button
              type="button"
              className="gap-sm bg-primary px-md text-label-md text-on-primary hover:bg-primary-hover active:bg-primary-pressed inline-flex h-9 items-center rounded-md transition-colors duration-150 ease-out"
            >
              <span>New task</span>
              <kbd className="bg-on-primary/15 text-mono-sm text-on-primary rounded-sm px-1.5 py-0.5 font-mono">
                C
              </kbd>
            </button>
            <button
              type="button"
              className="border-border-control bg-surface px-md text-label-md text-on-surface hover:bg-surface-muted inline-flex h-9 items-center rounded-md border transition-colors duration-150 ease-out"
            >
              Filter
            </button>
            <button
              type="button"
              disabled
              className="bg-surface-muted px-md text-label-md text-text-disabled inline-flex h-9 cursor-not-allowed items-center rounded-md"
            >
              Disabled
            </button>
          </div>
        </header>

        <section className="space-y-md border-border bg-surface p-lg rounded-lg border">
          <div className="space-y-xs">
            <h2 className="text-headline-md text-on-surface">
              Priority spectrum
            </h2>
            <p className="text-body-md text-text-secondary">
              Thermal red-to-blue ramp with soft card fills, 4px left accent
              stripes, and labeled badges.
            </p>
          </div>
          <div className="gap-md grid sm:grid-cols-2 lg:grid-cols-5">
            {PRIORITY_SPECIMENS.map((item) => (
              <article
                key={item.key}
                className={`p-md pl-lg shadow-card relative overflow-hidden rounded-md border ${item.cardClass}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1 ${item.stripeClass}`}
                />
                <div className="gap-sm flex items-center justify-between">
                  <span className="text-mono-sm text-text-secondary font-mono">
                    {item.key}
                  </span>
                  <span
                    className={`text-label-sm rounded-sm px-1.5 py-0.5 ${item.badgeClass}`}
                  >
                    {item.label}
                  </span>
                </div>
                <p className="mt-sm text-body-md text-on-surface font-medium">
                  {item.title}
                </p>
                <p className="mt-sm text-mono-sm text-text-secondary font-mono tabular-nums">
                  {item.points} pts
                </p>
              </article>
            ))}
          </div>
        </section>

        <div className="gap-lg grid md:grid-cols-2">
          <section className="space-y-md border-border bg-surface p-lg rounded-lg border">
            <div className="space-y-xs">
              <h2 className="text-headline-md text-on-surface">
                Status workflow
              </h2>
              <p className="text-body-md text-text-secondary">
                Four non-overlapping hues kept distinct from the priority
                spectrum.
              </p>
            </div>
            <div className="gap-sm flex flex-wrap items-center">
              {STATUS_SPECIMENS.map((status) => (
                <span
                  key={status.label}
                  className={`px-sm text-label-sm inline-flex items-center gap-1.5 rounded-full py-1 ${status.chipClass}`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${status.dotClass}`}
                  />
                  <span>{status.label}</span>
                </span>
              ))}
            </div>
            <div className="gap-sm border-border pt-md flex flex-wrap items-center border-t">
              <span className="bg-success-surface px-sm text-label-sm text-success-ink rounded-full py-1">
                Saved
              </span>
              <span className="bg-warning-surface px-sm text-label-sm text-warning-ink rounded-full py-1">
                Aging task
              </span>
              <span className="bg-error-surface px-sm text-label-sm text-error-ink rounded-full py-1">
                Save failed
              </span>
            </div>
          </section>

          <section className="space-y-md border-border bg-surface p-lg rounded-lg border">
            <div className="space-y-xs">
              <h2 className="text-headline-md text-on-surface">
                Foundation &amp; chrome
              </h2>
              <p className="text-body-md text-text-secondary">
                Quiet structural palette with deliberate navy actions and crisp
                keyboard focus.
              </p>
            </div>
            <div className="gap-sm grid grid-cols-2 sm:grid-cols-3">
              {FOUNDATION_SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className="gap-sm border-border p-sm flex items-center rounded-md border"
                >
                  <span
                    aria-hidden="true"
                    className={`h-7 w-7 shrink-0 rounded-sm ${swatch.swatchClass}`}
                  />
                  <div className="min-w-0">
                    <p className="text-mono-sm text-on-surface truncate font-mono">
                      {swatch.name}
                    </p>
                    <p className="text-caption text-text-secondary truncate">
                      {swatch.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
