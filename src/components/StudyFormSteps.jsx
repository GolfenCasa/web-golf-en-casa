import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";

export function StudyFormProgress({ step, title, as: Heading = "h2" }) {
  const heading = useRef(null);
  const previousStep = useRef(step);

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    heading.current.focus({ preventScroll: true });
    heading.current.scrollIntoView({ block: "start" });
  }, [step]);

  return (
    <>
      <Heading id="study-step" tabIndex={-1} ref={heading} className="flex scroll-mt-32 items-center justify-between gap-2 text-xl font-bold outline-none sm:text-2xl">
        <span>{title}</span>
        <span className="shrink-0 rounded-full bg-emerald-400/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
          Paso {step} de 2
        </span>
      </Heading>
      <div aria-hidden="true" className="mb-4 mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full bg-emerald-400 motion-safe:transition-all ${step === 1 ? "w-1/2" : "w-full"}`} />
      </div>
    </>
  );
}

// Keep native validation without firing a submit event for an intermediate step.
export function ContinueStudyButton({ onContinue }) {
  return (
    <button
      type="button"
      onClick={(event) => {
        if (event.currentTarget.form.reportValidity()) onContinue();
      }}
      className="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-400 px-5 py-4 font-bold text-zinc-950 transition hover:bg-emerald-300"
    >
      Continuar <ArrowRight aria-hidden="true" className="ml-2 h-5 w-5" />
    </button>
  );
}
