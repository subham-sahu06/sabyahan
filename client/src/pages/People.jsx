import { useState } from 'react';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { PlaceGroups } from '../components/PlaceCards.jsx';
import { Button, Message } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';
import { findPlaces } from '../lib/people.js';

export function People() {
  useTitle('People');
  const [words, setWords] = useState('');
  const groups = findPlaces(words);

  return (
    <Layout>
      <PageHead title="People" text="Who sits in which room at NIST University, and where the halls are">
        <form role="search" onSubmit={(event) => event.preventDefault()} className="w-full lg:w-96">
          <label htmlFor="find-person" className="sr-only">Find a name or a room</label>
          <input id="find-person" type="search" autoComplete="off" maxLength={60} placeholder="Find a name or a room" value={words} onChange={(event) => setWords(event.target.value)} className="control h-14 rounded-[14px] px-4 text-lg" />
        </form>
      </PageHead>
      <PageBody>
        <p role="status" className="sr-only">{words && `${groups.reduce((sum, { places }) => sum + places.length, 0)} found`}</p>
        {groups.length ? <PlaceGroups groups={groups} /> : (
          <Message title={`Nobody found for “${words.trim()}”`} text="Write only the first name, or only the room number">
            <Button onClick={() => setWords('')}>See everybody</Button>
          </Message>
        )}
      </PageBody>
    </Layout>
  );
}
