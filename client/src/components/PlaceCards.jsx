/** The room as it stands on the door: the building small, the number large. */
function RoomTile({ building, room }) {
  return (
    <div className="shrink-0 whitespace-nowrap rounded-xl bg-lit-2 px-4 py-3">
      <p className="text-sm text-ink-2">{building}</p>
      <p className={`wide font-semibold tabular-nums text-glow ${room.length > 4 ? 'text-xl leading-[34px]' : 'text-2xl'}`}>{room}</p>
    </div>
  );
}

function PlaceCard({ place: { building, room, name, text, people = [] } }) {
  // A room with a whole department in it gets a list in two columns.
  const many = people.length > 4;
  return (
    <li className={`card flex min-w-0 gap-4 rounded-2xl p-3 ${many ? 'flex-col' : ''}`}>
      {room && (
        <div className="flex shrink-0 items-center gap-4 self-start">
          <RoomTile building={building} room={room} />
          {many && <p className="text-lg text-ink-2">{people.length} teachers</p>}
        </div>
      )}
      <div className={many ? 'px-3 pb-3' : `flex min-h-20 min-w-0 flex-1 flex-col justify-center self-start py-1 pr-2 ${room ? '' : 'pl-3'}`}>
        {name && <h3 className="text-lg font-semibold">{name}</h3>}
        {text && <p className="text-pretty text-ink-2">{text}</p>}
        {people.length > 0 && (
          <ul className={many ? 'grid gap-x-8 sm:grid-cols-2' : `space-y-3 ${name ? 'mt-2' : ''}`}>
            {people.map((person) => (
              <li key={person.name} className={many ? 'border-t border-line py-2.5' : ''}>
                <p className={many ? '' : 'text-lg font-semibold'}>{person.name}</p>
                {person.role && <p className="text-pretty text-ink-2">{person.role}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

const COLUMNS = { 1: '', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-2' };
const WIDTH = { 1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3' };

/** Two groups share a row only when their places fill all three columns of it. */
const shareRow = (left, right) => Boolean(left && right) && right.beside === left.id && left.places.length + right.places.length === 3;

/** The places of every group, as many side by side as the group has. groups: [{ id, name, text?, beside?, places }] */
export function PlaceGroups({ groups }) {
  return (
    <div className="grid gap-y-12 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-16">
      {groups.map((group, i) => {
        const { id, name, text, places } = group;
        const shared = shareRow(groups[i - 1], group) || shareRow(group, groups[i + 1]);
        return (
          <section key={id} id={id} className={`flex min-w-0 scroll-mt-6 flex-col lg:scroll-mt-24 ${WIDTH[shared ? places.length : 3]}`}>
            <h2 className="wide text-2xl font-semibold">{name}</h2>
            {text && <p className="mt-1 text-ink-2">{text}</p>}
            <ul className={`mt-5 grid flex-1 gap-4 lg:gap-6 ${COLUMNS[places.length]}`}>
              {places.map((place) => <PlaceCard key={`${place.building}${place.room}${place.name}`} place={place} />)}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
