import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { elev, iconStroke, layout, radius } from "./design";
import { faqs as defaultFaqs } from "./faq-data";
import { cn } from "@/lib/utils";

export type FaqItem = {
  q: string;
  a: string;
};

export function FAQ({
  items = defaultFaqs,
  heading = "Still deciding if Dental Assist is right for your practice?",
  lead = "Straight answers for owners and managers evaluating Dental Assist.",
  fullWidth = false,
}: {
  items?: readonly FaqItem[];
  heading?: string;
  lead?: string;
  /** Mobile accordion fills the page gutters. Desktop keeps the 820px column. */
  fullWidth?: boolean;
} = {}) {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();
  const reduceMotion = useReducedMotion();

  return (
    <div className={cn(fullWidth ? "w-full lg:mx-auto lg:max-w-[820px]" : "mx-auto max-w-[820px]")}>
      <div className="mx-auto max-w-lg text-center">
        <div className={layout.eyebrow}>FAQ</div>
        <h2
          id="faq-heading"
          className={cn(
            layout.h2,
            "mt-2.5",
            fullWidth && "max-lg:mt-1.5 max-lg:text-[22px] max-lg:leading-[1.15]",
          )}
        >
          {heading}
        </h2>
        <p
          className={cn(
            layout.lead,
            "mx-auto mt-3 max-w-[40ch]",
            fullWidth && "max-lg:mt-2",
          )}
        >
          {lead}
        </p>
      </div>

      <div
        className={cn(
          "mt-8 overflow-hidden border border-border/55 bg-card",
          fullWidth && "max-lg:mt-4",
          radius.card,
          elev.card,
        )}
      >
        {items.map((item, i) => {
          const isOpen = open === i;
          const panelId = `${baseId}-panel-${i}`;
          const buttonId = `${baseId}-button-${i}`;
          const isLast = i === items.length - 1;
          return (
            <div key={item.q} className={cn(!isLast && "border-b border-border/50")}>
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className={cn(
                    "group flex w-full items-start justify-between text-left transition-colors hover:bg-[#F1F5F9]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    fullWidth
                      ? "gap-3 px-5 py-3.5 max-md:px-4 max-md:py-3 lg:min-h-12 lg:gap-4 lg:px-6 lg:py-4"
                      : "min-h-12 gap-4 px-5 py-4 sm:px-6",
                  )}
                >
                  <span className="text-[15px] font-medium leading-snug tracking-tight text-foreground">
                    {item.q}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors",
                      isOpen
                        ? "bg-[oklch(0.94_0.02_260)] text-[oklch(0.4_0.08_260)]"
                        : "bg-transparent group-hover:bg-secondary/60",
                    )}
                  >
                    {isOpen ? (
                      <Minus className="h-3.5 w-3.5" strokeWidth={iconStroke} aria-hidden />
                    ) : (
                      <Plus className="h-3.5 w-3.5" strokeWidth={iconStroke} aria-hidden />
                    )}
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                aria-hidden={!isOpen}
                inert={!isOpen}
                className={cn(
                  "grid overflow-hidden",
                  reduceMotion
                    ? "transition-none"
                    : "transition-[grid-template-rows,opacity] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="min-h-0 overflow-hidden">
                  <p
                    className={cn(
                      "text-muted-foreground",
                      fullWidth
                        ? "px-5 pb-4 text-[14px] leading-[1.65] max-md:px-4 lg:px-6 lg:pb-5 lg:leading-[1.7]"
                        : "px-5 pb-5 text-[14px] leading-[1.7] sm:px-6",
                    )}
                  >
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
