import { ArrowUpRight } from 'lucide-react';
import { Button, outside } from './ui.jsx';

// The boxes get a little lighter with every stage, as they do with every year on the PYQ page.
const tints = ['bg-lit-1', 'bg-lit-2', 'bg-lit-3', 'bg-lit-4'];

function Step({ number, step: { name, text, link }, tint }) {
  return (
    <li className={`flex min-w-0 gap-3 rounded-2xl p-5 md:flex-col md:gap-2 xl:p-6 ${tint}`}>
      <span className="wide w-10 shrink-0 text-2xl/[26px] font-semibold tabular-nums text-glow md:w-auto md:text-3xl">{number}</span>
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <h3 className="text-lg font-semibold">{name}</h3>
        <p className="mt-1 text-pretty text-ink-2">{text}</p>
        {link && (
          <div className="mt-auto pt-4">
            {link.to ? <Button look="line" to={link.to}>{link.name}</Button> : (
              <Button look="line" href={link.href} {...outside}>
                {link.name}
                <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" className="-mr-1" />
              </Button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

/** A way in stages with three steps each, numbered from the first to the last. stages: [{ name, text, steps: [{ name, text, link? }] }] */
export function Stages({ stages }) {
  return (
    <div className="space-y-12 lg:space-y-6">
      {stages.map((stage, i) => {
        const before = stages.slice(0, i).flatMap(({ steps }) => steps).length;
        return (
          <section key={stage.name} className="grid gap-4 lg:grid-cols-4 lg:gap-6">
            <div className="lg:py-6">
              <h2 className="wide text-2xl font-semibold">{stage.name}</h2>
              <p className="mt-1 text-pretty text-ink-2">{stage.text}</p>
            </div>
            <ol className="grid gap-3 md:grid-cols-3 lg:col-span-3 lg:gap-6">
              {stage.steps.map((step, k) => <Step key={step.name} number={before + k + 1} step={step} tint={tints[i]} />)}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
