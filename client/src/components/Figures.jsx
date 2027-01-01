/**
 * The drawings in answers. Each one is made of small pictures that stand side by side where there is room,
 * so their words stay readable on a phone. Their colours are those of the card around them.
 */

const TONES = {
  plain: { fill: 'var(--color-card)', text: 'currentColor' },
  tint: { fill: 'var(--color-lit-2)', text: 'currentColor' },
  strong: { fill: 'var(--color-beam)', text: 'var(--color-deep)' },
  none: { fill: 'none', text: 'currentColor' },
};
const LINE = 'var(--color-edge)';

/** One picture. Its size is in pixels, and it only gets smaller when the screen is narrower than that. */
export function Picture({ width, height, label, name, children }) {
  return (
    <figure className="max-w-full" style={{ width }}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="block h-auto w-full" fontSize="15" textAnchor="middle">
        {children}
      </svg>
      {name && <figcaption className="mt-2 text-center text-sm font-medium">{name}</figcaption>}
    </figure>
  );
}

export function Words({ x, y, children, ...props }) {
  return <text x={x} y={y} dominantBaseline="central" fill="currentColor" {...props}>{children}</text>;
}

function Box({ x, y, w, h, tone = 'tint', r = 8, dashed = false, children }) {
  const lines = [children].flat();
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={TONES[tone].fill} stroke={LINE} strokeWidth="1.25" strokeDasharray={dashed ? '5 4' : undefined} />
      {lines.map((line, i) => line !== undefined && (
        <Words key={i} x={x + w / 2} y={y + h / 2 + (i - (lines.length - 1) / 2) * 17} fill={TONES[tone].text} fontWeight={i ? 400 : 500} fontSize={i ? 14 : 15}>{line}</Words>
      ))}
    </g>
  );
}

function Ball({ x, y, r = 20, tone = 'plain', children }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={TONES[tone].fill} stroke={LINE} strokeWidth="1.25" />
      <Words x={x} y={y} fill={TONES[tone].text} fontWeight="500">{children}</Words>
    </g>
  );
}

const Dot = ({ x, y }) => <circle cx={x} cy={y} r="4" fill="currentColor" />;

/** A line through all points with a head at its end. `both` puts one at the start too. */
export function Arrow({ points, both = false, dashed = false }) {
  const head = ([x, y], [fromX, fromY]) => {
    const angle = Math.atan2(y - fromY, x - fromX);
    const corner = (turn) => `${x - 9 * Math.cos(angle + turn)},${y - 9 * Math.sin(angle + turn)}`;
    return <polygon points={`${x},${y} ${corner(0.42)} ${corner(-0.42)}`} fill="currentColor" />;
  };
  return (
    <g>
      <polyline points={points.map((point) => point.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray={dashed ? '5 4' : undefined} />
      {head(points.at(-1), points.at(-2))}
      {both && head(points[0], points[1])}
    </g>
  );
}

function Layers() {
  const rows = [['plain', ['Users', 'people, machines, other computers']], ['tint', ['Programs', 'compilers, browsers, games']], ['strong', ['Operating system']], ['tint', ['Hardware', 'CPU, memory, I/O devices']]];
  return (
    <Picture width={320} height={280} label="The parts of a computer system from top to bottom: users, programs, operating system, hardware">
      {rows.map(([tone, lines], i) => <Box key={i} x={1} y={1 + i * 76} w={318} h={50} tone={tone}>{lines}</Box>)}
      {[0, 1, 2].map((i) => <Arrow key={i} points={[[160, 52 + i * 76], [160, 76 + i * 76]]} both />)}
    </Picture>
  );
}

function ThreadModel({ name, users, kernels, links }) {
  const place = (count, i) => 110 + (i - (count - 1) / 2) * 50;
  return (
    <Picture width={220} height={178} name={name} label={`${name}: ${users} user threads and ${kernels} kernel threads`}>
      <line x1="0" x2="220" y1="98" y2="98" stroke={LINE} strokeDasharray="4 4" />
      {links.map(([user, kernel]) => <Arrow key={`${user}${kernel}`} points={[[place(users, user), 64], [place(kernels, kernel), 120]]} both />)}
      {Array.from({ length: users }, (_, i) => <Ball key={i} x={place(users, i)} y={42}>U</Ball>)}
      {Array.from({ length: kernels }, (_, i) => <Ball key={i} x={place(kernels, i)} y={142} tone="strong">K</Ball>)}
      <Words x={110} y={10} fontSize="14">user threads</Words>
      <Words x={110} y={172} fontSize="14">kernel threads</Words>
    </Picture>
  );
}

function Threads() {
  return (
    <>
      <ThreadModel name="Many-to-one" users={3} kernels={1} links={[[0, 0], [1, 0], [2, 0]]} />
      <ThreadModel name="One-to-one" users={3} kernels={3} links={[[0, 0], [1, 1], [2, 2]]} />
      <ThreadModel name="Many-to-many" users={4} kernels={2} links={[[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [3, 1]]} />
    </>
  );
}

function Circular() {
  return (
    <Picture width={320} height={214} label="Circular wait: the printer is held by P1, P1 wants the scanner, the scanner is held by P2, P2 wants the printer">
      <Box x={110} y={1} w={100} h={38}>Printer</Box>
      <Box x={110} y={175} w={100} h={38}>Scanner</Box>
      <Ball x={34} y={107} r={24} tone="strong">P1</Ball>
      <Ball x={286} y={107} r={24} tone="strong">P2</Ball>
      <Arrow points={[[110, 32], [52, 89]]} />
      <Arrow points={[[52, 125], [110, 182]]} />
      <Arrow points={[[210, 182], [268, 125]]} />
      <Arrow points={[[268, 89], [210, 32]]} />
      <Words x={104} y={75} fontSize="14">P1 holds</Words>
      <Words x={104} y={139} fontSize="14">P1 wants</Words>
      <Words x={216} y={139} fontSize="14">P2 holds</Words>
      <Words x={216} y={75} fontSize="14">P2 wants</Words>
    </Picture>
  );
}

function ResourceGraph({ name, label, second }) {
  return (
    <Picture width={250} height={206} name={name} label={label}>
      <Box x={95} y={1} w={60} h={40} />
      <Box x={95} y={165} w={60} h={40} />
      <Words x={76} y={12} fontWeight="500">R1</Words>
      <Words x={76} y={194} fontWeight="500">R2</Words>
      <Arrow points={[[second ? 112 : 125, 21], [41, 86]]} />
      <Arrow points={[[41, 120], [95, 176]]} />
      <Arrow points={[[125, 185], [209, 120]]} />
      <Arrow points={[[209, 86], [155, 30]]} />
      <Dot x={second ? 112 : 125} y={21} />
      {second && <Dot x={138} y={21} />}
      <Dot x={125} y={185} />
      {second && <Arrow points={[[138, 21], [127, 80]]} />}
      <Ball x={26} y={103} r={21}>P1</Ball>
      <Ball x={224} y={103} r={21}>P2</Ball>
      {second && <Ball x={125} y={103} r={21}>P3</Ball>}
    </Picture>
  );
}

function Graph() {
  return (
    <>
      <ResourceGraph name="A deadlock" label="P1 holds R1 and requests R2, P2 holds R2 and requests R1" />
      <ResourceGraph name="A cycle, but no deadlock" second label="The same cycle, but R1 has a second instance that P3 holds, and P3 waits for nothing" />
    </>
  );
}

function Ipc() {
  return (
    <>
      <Picture width={240} height={206} name="Shared memory" label="Process A and process B both read and write the same shared memory">
        <Box x={1} y={1} w={108} h={44}>Process A</Box>
        <Box x={131} y={1} w={108} h={44}>Process B</Box>
        <Box x={41} y={91} w={158} h={44} tone="strong">Shared memory</Box>
        <Arrow points={[[55, 47], [90, 89]]} both />
        <Arrow points={[[185, 47], [150, 89]]} both />
        <Box x={1} y={165} w={238} h={40} tone="plain">Kernel</Box>
      </Picture>
      <Picture width={240} height={206} name="Message passing" label="Process A sends a message to the kernel, and process B receives it from there">
        <Box x={1} y={1} w={108} h={44}>Process A</Box>
        <Box x={131} y={1} w={108} h={44}>Process B</Box>
        <Arrow points={[[55, 47], [55, 123]]} />
        <Arrow points={[[185, 123], [185, 47]]} />
        <Words x={78} y={84} fontSize="14">send</Words>
        <Words x={156} y={84} fontSize="14">receive</Words>
        <Box x={1} y={125} w={238} h={80} tone="plain" />
        <Words x={120} y={142} fontWeight="500">Kernel</Words>
        {['m1', 'm2', 'm3'].map((name, i) => <Box key={name} x={51 + i * 46} y={158} w={46} h={32} r={0} tone="strong">{name}</Box>)}
      </Picture>
    </>
  );
}

function Paging() {
  return (
    <Picture width={340} height={250} label="The page number p chooses a row of the page table, the frame number f in it and the offset d make the physical address">
      <Box x={1} y={16} w={60} h={38}>CPU</Box>
      <Words x={150} y={8} fontSize="14">logical address</Words>
      <Box x={108} y={18} w={42} h={34} r={0} tone="strong">p</Box>
      <Box x={150} y={18} w={42} h={34} r={0}>d</Box>
      <Arrow points={[[61, 35], [107, 35]]} />
      <Arrow points={[[129, 52], [129, 101]]} />
      <Box x={1} y={104} w={60} h={34}>PTBR</Box>
      <Arrow points={[[61, 110], [98, 110]]} />
      {[0, 1, 2, 3].map((i) => <Box key={i} x={99} y={102 + i * 31} w={60} h={31} r={0} tone={i === 2 ? 'strong' : 'plain'}>{i === 2 ? 'f' : undefined}</Box>)}
      <Words x={76} y={180} fontSize="14">row p</Words>
      <Words x={129} y={240} fontSize="14">page table</Words>
      <Words x={228} y={72} fontSize="14">physical address</Words>
      <Box x={200} y={84} w={38} h={34} r={0} tone="strong">f</Box>
      <Box x={238} y={84} w={38} h={34} r={0}>d</Box>
      <Arrow points={[[159, 180], [219, 180], [219, 120]]} />
      <Arrow points={[[192, 35], [288, 35], [288, 101], [277, 101]]} />
      {[0, 1, 2, 3, 4].map((i) => <Box key={i} x={300} y={52 + i * 35} w={39} h={35} r={0} tone={i === 3 ? 'strong' : 'plain'}>{i === 3 ? 'f' : undefined}</Box>)}
      <Arrow points={[[238, 118], [238, 174], [299, 174]]} />
      <Words x={312} y={240} fontSize="14">memory</Words>
    </Picture>
  );
}

function Kernels() {
  return (
    <>
      <Picture width={250} height={226} name="Monolithic kernel" label="Programs run in user mode, all services are in one big kernel above the hardware">
        <Box x={1} y={1} w={248} h={38} tone="plain">Programs</Box>
        <line x1="0" x2="250" y1="52" y2="52" stroke={LINE} strokeDasharray="4 4" />
        <Box x={1} y={65} w={248} h={110} tone="strong">{['Kernel', 'scheduling, IPC, memory', 'file system, networking', 'device drivers']}</Box>
        <Box x={1} y={187} w={248} h={38} tone="tint">Hardware</Box>
      </Picture>
      <Picture width={250} height={226} name="Microkernel" label="File system and drivers run in user mode beside the programs, the kernel is small">
        <Box x={1} y={1} w={248} h={38} tone="plain">Programs</Box>
        <Box x={1} y={47} w={120} h={54}>{['File system', 'server']}</Box>
        <Box x={129} y={47} w={120} h={54}>{['Drivers', 'server']}</Box>
        <line x1="0" x2="250" y1="114" y2="114" stroke={LINE} strokeDasharray="4 4" />
        <Box x={1} y={127} w={248} h={48} tone="strong">{['Microkernel', 'scheduling, IPC, memory']}</Box>
        <Box x={1} y={187} w={248} h={38} tone="tint">Hardware</Box>
      </Picture>
    </>
  );
}

const PLACES = Array.from({ length: 12 }, (_, i) => ({ x: 1 + (i % 4) * 55, y: 1 + Math.floor(i / 4) * 41 }));

function DiskBlocks({ name, label, used, index, note, children }) {
  return (
    <Picture width={220} height={162} name={name} label={label}>
      {PLACES.map(({ x, y }, i) => <Box key={i} x={x} y={y} w={53} h={34} r={5} tone={i === index ? 'strong' : used.includes(i) ? 'tint' : 'plain'}>{i}</Box>)}
      {children}
      <Words x={110} y={146} fontSize="14">{note}</Words>
    </Picture>
  );
}

function Allocation() {
  return (
    <>
      <DiskBlocks name="Contiguous" label="The file is in the blocks 4, 5, 6 and 7, one after the other" used={[4, 5, 6, 7]} note="directory: start 4, length 4" />
      <DiskBlocks name="Linked" label="The file is in the blocks 1, 6, 8 and 11, each points to the next one" used={[1, 6, 8, 11]} note="directory: first 1, last 11">
        <Arrow points={[[90, 31], [128, 46]]} />
        <Arrow points={[[120, 67], [48, 87]]} />
        <Arrow points={[[28, 117], [28, 128], [192, 128], [192, 118]]} />
      </DiskBlocks>
      <DiskBlocks name="Indexed" label="Block 5 is the index block, it holds the numbers 1, 3, 8 and 10" used={[1, 3, 8, 10]} index={5} note="index block 5 holds 1, 3, 8, 10">
        <Arrow points={[[83, 41], [83, 36]]} />
        <Arrow points={[[106, 48], [172, 30]]} />
        <Arrow points={[[60, 72], [44, 87]]} />
        <Arrow points={[[104, 72], [124, 84]]} />
      </DiskBlocks>
    </>
  );
}

function States() {
  return (
    <Picture width={340} height={250} label="New to ready to running to terminated. Running goes back to ready at an interrupt, or to waiting for I/O, and from waiting to ready">
      <Box x={6} y={1} w={104} h={38} r={19} tone="plain">New</Box>
      <Box x={230} y={1} w={104} h={38} r={19} tone="plain">Terminated</Box>
      <Box x={6} y={107} w={104} h={38} r={19}>Ready</Box>
      <Box x={230} y={107} w={104} h={38} r={19} tone="strong">Running</Box>
      <Box x={118} y={211} w={104} h={38} r={19}>Waiting</Box>
      <Arrow points={[[58, 39], [58, 106]]} />
      <Words x={92} y={73} fontSize="14">admitted</Words>
      <Arrow points={[[282, 107], [282, 40]]} />
      <Words x={264} y={73} fontSize="14">exit</Words>
      <Arrow points={[[110, 119], [229, 119]]} />
      <Words x={170} y={107} fontSize="14">dispatch</Words>
      <Arrow points={[[230, 134], [111, 134]]} />
      <Words x={170} y={148} fontSize="14">interrupt</Words>
      <Arrow points={[[282, 145], [282, 230], [223, 230]]} />
      <Words x={286} y={242} fontSize="14">needs I/O</Words>
      <Arrow points={[[118, 230], [58, 230], [58, 146]]} />
      <Words x={56} y={242} fontSize="14">I/O is done</Words>
    </Picture>
  );
}

function Feedback() {
  const queues = [['Queue 0', 'Round Robin, 8 ms'], ['Queue 1', 'Round Robin, 16 ms'], ['Queue 2', 'FCFS']];
  return (
    <Picture width={340} height={246} label="A new process enters queue 0. If it is not finished it moves down to queue 1 and then to queue 2. Aging moves it up again">
      {queues.map((lines, i) => (
        <g key={i}>
          <Box x={84} y={1 + i * 98} w={172} h={48} tone={['strong', 'tint', 'plain'][i]}>{lines}</Box>
          <Arrow points={[[256, 25 + i * 98], [300, 25 + i * 98]]} />
          <Words x={320} y={25 + i * 98} fontSize="14">done</Words>
        </g>
      ))}
      <Words x={40} y={12} fontSize="14">new process</Words>
      <Arrow points={[[6, 25], [83, 25]]} />
      {[0, 1].map((i) => (
        <g key={i}>
          <Arrow points={[[200, 50 + i * 98], [200, 98 + i * 98]]} />
          <Words x={244} y={74 + i * 98} fontSize="14">not finished</Words>
          <Arrow points={[[130, 98 + i * 98], [130, 50 + i * 98]]} dashed />
          <Words x={104} y={74 + i * 98} fontSize="14">aging</Words>
        </g>
      ))}
    </Picture>
  );
}

function Disk() {
  return (
    <>
      <Picture width={250} height={214} name="One platter from above" label="Circles on a round plate are tracks, a piece of a track is a sector, the arm moves the head over them">
        <circle cx="100" cy="107" r="98" fill="var(--color-lit-2)" stroke={LINE} strokeWidth="1.25" />
        {[78, 58, 38].map((r) => <circle key={r} cx="100" cy="107" r={r} fill="none" stroke="currentColor" strokeWidth="1" />)}
        <path d="M100 29 A78 78 0 0 1 155.2 51.8" fill="none" stroke="var(--color-beam)" strokeWidth="11" />
        <circle cx="100" cy="107" r="9" fill="currentColor" />
        <Words x={100} y={128} fontSize="14">spindle</Words>
        <Words x={206} y={62} fontSize="14" textAnchor="start">track</Words>
        <line x1="202" x2="154" y1="64" y2="86" stroke="currentColor" />
        <Words x={186} y={26} fontSize="14" textAnchor="start">sector</Words>
        <line x1="182" x2="142" y1="28" y2="38" stroke="currentColor" />
        <line x1="236" x2="146" y1="190" y2="134" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <circle cx="146" cy="134" r="7" fill="var(--color-beam)" stroke="var(--color-card)" strokeWidth="2" />
        <Words x={226} y={164} fontSize="14">arm</Words>
      </Picture>
      <Picture width={250} height={214} name="The whole disk from the side" label="Three platters on one spindle. The tracks below each other form a cylinder. One arm moves all heads">
        <rect x="62" y="6" width="116" height="188" fill="var(--color-lit-2)" opacity="0.5" />
        {[40, 100, 160].map((y) => <ellipse key={y} cx="100" cy={y} rx="96" ry="13" fill="var(--color-card)" stroke={LINE} strokeWidth="1.25" />)}
        <line x1="100" x2="100" y1="6" y2="194" stroke="currentColor" strokeWidth="7" />
        {[62, 138].map((x) => <line key={x} x1={x} x2={x} y1="22" y2="178" stroke="var(--color-beam)" strokeWidth="2" strokeDasharray="5 4" />)}
        {[22, 82, 142].map((y) => <line key={y} x1="138" x2="232" y1={y} y2={y} stroke="currentColor" strokeWidth="3" />)}
        <line x1="232" x2="232" y1="14" y2="186" stroke="currentColor" strokeWidth="7" />
        {[22, 82, 142].map((y) => <circle key={y} cx="138" cy={y} r="5" fill="var(--color-beam)" />)}
        <Words x={56} y={12} fontSize="14" textAnchor="end">cylinder</Words>
        <Words x={56} y={187} fontSize="14" textAnchor="end">platters</Words>
        <Words x={203} y={204} fontSize="14">arm with heads</Words>
      </Picture>
    </>
  );
}

function Folder({ x, y, w = 58, children }) {
  return <Box x={x} y={y} w={w} h={28} r={5} tone="tint">{children}</Box>;
}
const File = ({ x, y }) => <rect x={x - 9} y={y} width="18" height="22" rx="3" fill="var(--color-card)" stroke={LINE} strokeWidth="1.25" />;
const Branch = ({ from: [x1, y1], to: [x2, y2] }) => <line x1={x1} x2={x2} y1={y1} y2={y2} stroke="currentColor" strokeWidth="1.25" />;

function Directories() {
  return (
    <>
      <Picture width={200} height={152} name="Single-level" label="One directory with all files in it">
        {[28, 76, 124, 172].map((x) => <Branch key={x} from={[100, 29]} to={[x, 92]} />)}
        <Folder x={60} y={1} w={80}>root</Folder>
        {[28, 76, 124, 172].map((x) => <File key={x} x={x} y={92} />)}
      </Picture>
      <Picture width={200} height={152} name="Two-level" label="The root has one directory for each user, each with its own files">
        {[46, 154].map((x) => <Branch key={x} from={[100, 29]} to={[x, 60]} />)}
        {[26, 66, 134, 174].map((x, i) => <Branch key={x} from={[i < 2 ? 46 : 154, 88]} to={[x, 122]} />)}
        <Folder x={60} y={1} w={80}>root</Folder>
        <Folder x={14} y={60} w={64}>user 1</Folder>
        <Folder x={122} y={60} w={64}>user 2</Folder>
        {[26, 66, 134, 174].map((x) => <File key={x} x={x} y={122} />)}
      </Picture>
      <Picture width={200} height={152} name="Tree" label="Directories hold files and other directories">
        {[46, 154].map((x) => <Branch key={x} from={[100, 29]} to={[x, 50]} />)}
        <Branch from={[46, 78]} to={[20, 100]} />
        <Branch from={[46, 78]} to={[76, 98]} />
        {[134, 174].map((x) => <Branch key={x} from={[154, 78]} to={[x, 100]} />)}
        {[60, 92].map((x) => <Branch key={x} from={[76, 122]} to={[x, 129]} />)}
        <Folder x={60} y={1} w={80}>root</Folder>
        <Folder x={14} y={50} w={64}>notes</Folder>
        <Folder x={122} y={50} w={64}>photos</Folder>
        <Folder x={48} y={97} w={56}>OS</Folder>
        {[20, 134, 174].map((x) => <File key={x} x={x} y={100} />)}
        {[60, 92].map((x) => <File key={x} x={x} y={129} />)}
      </Picture>
    </>
  );
}

function Blocks() {
  const blocks = [
    { size: 60, used: 50, who: 'P1', free: 10 },
    { size: 80, used: 0, free: 80 },
    { size: 160, used: 100, who: 'P2', free: 60 },
  ];
  const wide = (size) => size * 1.5;
  return (
    <Picture width={320} height={222} label="P1 is in the block of 60 MB, P2 in the block of 160 MB, and P3 with 150 MB fits nowhere">
      {blocks.map(({ size, used, who, free }, i) => (
        <g key={size}>
          <Words x={74} y={18 + i * 54} fontSize="14" textAnchor="end">{size} MB</Words>
          {used > 0 && <Box x={80} y={1 + i * 54} w={wide(used)} h={34} r={0} tone="strong">{`${who}, ${used}`}</Box>}
          <Box x={80 + wide(used)} y={1 + i * 54} w={wide(free)} h={34} r={0} tone="plain">{free > 10 ? `free, ${free}` : undefined}</Box>
          {free <= 10 && <Words x={80 + wide(size) + 8} y={18 + i * 54} fontSize="14" textAnchor="start">free, {free}</Words>}
        </g>
      ))}
      <Words x={74} y={190} fontSize="14" textAnchor="end">waiting</Words>
      <Box x={80} y={173} w={wide(150)} h={34} r={0} tone="none" dashed>P3, 150</Box>
    </Picture>
  );
}

export const FIGURES = {
  layers: Layers,
  threads: Threads,
  circular: Circular,
  graph: Graph,
  ipc: Ipc,
  paging: Paging,
  kernels: Kernels,
  allocation: Allocation,
  states: States,
  feedback: Feedback,
  disk: Disk,
  directories: Directories,
  blocks: Blocks,
};
