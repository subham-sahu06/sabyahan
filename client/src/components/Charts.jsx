import { Picture, Words } from './Figures.jsx';

const numbers = (line) => line.split(' ').map(Number);

/** When which process has the CPU. Each line is "P1 0 8": its name, its start and its end. Short ones get some more room, so the times under them do not touch. */
export function Gantt({ lines }) {
  const parts = lines.map((line) => line.split(' ')).map(([name, from, to]) => ({ name, from, to, length: to - from }));
  const label = parts.map(({ name, from, to }) => `${name} from ${from} to ${to}`).join(', ');
  const time = 'absolute top-full text-sm';
  return (
    <div role="img" aria-label={`Gantt chart: ${label}`} className="flex max-w-2xl pb-6 tabular-nums">
      {parts.map(({ name, from, to, length }, i) => (
        <div key={from} className="group relative flex-1" style={{ flexGrow: length, minWidth: `min(1.75rem, ${100 / parts.length}%)` }}>
          <div className={`flex h-12 items-center justify-center border border-l-0 border-edge group-first:border-l ${name === 'idle' ? 'text-sm text-ink-2' : 'bg-lit-2 font-medium'}`}>{name}</div>
          <span className={`${time} left-0 -translate-x-1/2`}>{from}</span>
          {i === parts.length - 1 && <span className={`${time} right-0 translate-x-1/2`}>{to}</span>}
        </div>
      ))}
    </div>
  );
}

/**
 * What is in the frames of the memory after each page. One small column for each page that is needed:
 * its number, the frames, and a cross if it was a page fault. On a phone the columns go on in the next row.
 */
export function Frames({ lines }) {
  const [pages, ...rest] = lines.map((line) => line.split(' ').slice(1));
  const faults = rest.pop();
  return (
    <ol aria-label="Pages in the order in which they are needed" className="flex max-w-3xl flex-wrap gap-x-1.5 gap-y-4 text-center tabular-nums">
      {pages.map((page, i) => (
        <li key={i} className="w-7">
          <p className="font-semibold"><span className="sr-only">Page </span>{page}</p>
          <p className="sr-only">Frames {rest.map((frame) => frame[i]).join(', ')}{faults[i] === 'x' && ', page fault'}</p>
          <div aria-hidden="true">
            {rest.map((frame, row) => (
              <p key={row} className={`-mt-px flex h-7 items-center justify-center border border-edge first:mt-0 ${faults[i] === 'x' && frame[i] === page ? 'bg-beam font-medium text-deep' : 'bg-card/60'}`}>
                {frame[i] === '-' ? '' : frame[i]}
              </p>
            ))}
            <p className="mt-0.5 h-5 leading-5">{faults[i] === 'x' ? '×' : ''}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

const WIDTH = 320;
const SIDE = 40;
const STEP = 30;

/** Where the number of a stop stands, so no line runs through it: on the side that both lines leave free, or above the line if it goes straight on. */
function besideStop(x, before, after) {
  const fromLeft = before ? before.x < x : after.x < x;
  const toLeft = after ? after.x < x : fromLeft;
  if (fromLeft === toLeft) return fromLeft ? { dx: 10, dy: 0, textAnchor: 'start' } : { dx: -10, dy: 0, textAnchor: 'end' };
  return toLeft ? { dx: -8, dy: -9, textAnchor: 'end' } : { dx: 8, dy: -9, textAnchor: 'start' };
}

/** The way of the disk head from cylinder to cylinder, from top to bottom. First line: the first and the last cylinder of the disk. Second line: the start and every stop. */
export function HeadPath({ lines }) {
  const [[low, high], stops] = lines.map(numbers);
  const points = stops.map((stop, i) => ({ stop, x: SIDE + ((stop - low) / (high - low)) * (WIDTH - 2 * SIDE), y: 48 + i * STEP }));
  return (
    <Picture width={WIDTH} height={points.at(-1).y + 12} label={`The head moves from cylinder ${stops.join(' to ')}`}>
      <line x1={SIDE} x2={WIDTH - SIDE} y1="24" y2="24" stroke="currentColor" />
      {[[low, SIDE], [high, WIDTH - SIDE]].map(([end, x]) => (
        <g key={end}>
          <line x1={x} x2={x} y1="19" y2="29" stroke="currentColor" />
          <Words x={x} y={9} fontSize="14">{end}</Words>
        </g>
      ))}
      <polyline points={points.map(({ x, y }) => `${x},${y}`).join(' ')} fill="none" stroke="var(--color-beam)" strokeWidth="2" />
      {points.map(({ stop, x, y }, i) => {
        const { dx, dy, textAnchor } = besideStop(x, points[i - 1], points[i + 1]);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="4.5" fill="var(--color-beam)" />
            <Words x={x + dx} y={y + dy} textAnchor={textAnchor} fontSize="14" fontWeight={i ? 400 : 600}>{stop}</Words>
          </g>
        );
      })}
    </Picture>
  );
}
