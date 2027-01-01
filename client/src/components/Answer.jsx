import { Frames, Gantt, HeadPath } from './Charts.jsx';
import { FIGURES } from './Figures.jsx';

/** Words between ** and ** are strong. */
const rich = (text) => text.split('**').map((part, i) => (i % 2 ? <strong key={i} className="font-semibold">{part}</strong> : part));

const items = (list) => list.map((item) => <li key={item} className="pl-1">{rich(item)}</li>);

function Table({ head, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left tabular-nums lg:w-auto lg:min-w-[60%]">
        <thead>
          <tr className="border-b border-edge">{head.map((cell) => <th key={cell} scope="col" className="py-2 pr-3 align-bottom font-semibold last:pr-0 lg:pr-8">{cell}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join()} className="border-b border-line last:border-0">
              {row.map((cell, i) => <td key={i} className="py-2 pr-3 align-top last:pr-0 lg:pr-8">{rich(cell)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Figure({ lines: [name] }) {
  const Drawing = FIGURES[name];
  return <div className="flex flex-wrap gap-x-12 gap-y-8 py-2"><Drawing /></div>;
}

const BLOCKS = {
  paragraph: ({ text }) => <p className="max-w-[46rem] text-pretty">{rich(text)}</p>,
  list: (block) => <ul className="max-w-[46rem] list-disc space-y-1.5 pl-5 marker:text-glow">{items(block.items)}</ul>,
  steps: (block) => <ol className="max-w-[46rem] list-decimal space-y-1.5 pl-6 marker:font-medium marker:text-glow">{items(block.items)}</ol>,
  table: Table,
  program: ({ lines }) => <pre className="w-fit min-w-[min(100%,26rem)] max-w-full overflow-x-auto rounded-xl bg-card/70 p-3 font-mono text-[13px] leading-5 sm:p-4 sm:text-[14px] sm:leading-[22px]">{lines.join('\n')}</pre>,
  figure: Figure,
  gantt: Gantt,
  frames: Frames,
  path: HeadPath,
};

/** An answer with its tables, programs and drawings. */
export function Answer({ blocks }) {
  return (
    <div className="space-y-4 leading-[26px] lg:text-[17px] lg:leading-7">
      {blocks.map((block, i) => {
        const Block = BLOCKS[block.type];
        return <Block key={i} {...block} />;
      })}
    </div>
  );
}
