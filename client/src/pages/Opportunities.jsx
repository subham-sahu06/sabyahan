import { Navigate, useParams } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { DateTile, OpportunityList, VideoColumns } from '../components/OpportunityCards.jsx';
import { Stages } from '../components/Steps.jsx';
import { Button, outside, Switch } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';
import { GROUPS, OPPORTUNITIES } from '../lib/opportunities.js';
import { NotFound } from './NotFound.jsx';

const itemsOf = (group) => OPPORTUNITIES.filter((item) => item.group === group);

/** /opportunities/internships and /opportunities/competitions are lists, any other name is the page of one opportunity. */
export function Opportunities() {
  const { slug } = useParams();
  if (!slug) return <Navigate to="/opportunities/internships" replace />;
  if (Object.hasOwn(GROUPS, slug)) return <Group group={slug} />;
  const item = OPPORTUNITIES.find((one) => one.slug === slug);
  return item ? <Opportunity item={item} /> : <NotFound />;
}

function Group({ group }) {
  useTitle(GROUPS[group].name);
  const tabs = Object.entries(GROUPS).map(([key, { name }]) => ({
    key, name, to: `/opportunities/${key}`, count: itemsOf(key).length, open: key === group,
  }));
  return (
    <Layout>
      <PageHead title="Opportunities" text={GROUPS[group].text}>
        <Switch label="Kind of opportunity" items={tabs} className="shrink-0" />
      </PageHead>
      <PageBody><OpportunityList items={itemsOf(group)} /></PageBody>
    </Layout>
  );
}

function Facts({ facts }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {facts.map(({ name, value, text }) => (
        <div key={name} className="min-w-0 card rounded-2xl p-5 xl:p-6">
          <dt className="text-sm text-ink-2">{name}</dt>
          <dd>
            <p className="mt-1 text-lg font-semibold">{value}</p>
            <p className="mt-0.5 text-pretty text-ink-2">{text}</p>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Rows({ title, children }) {
  return (
    <section className="card rounded-2xl p-5 lg:p-6">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      <ul>{children}</ul>
    </section>
  );
}

const row = 'border-t border-line py-3';

function Opportunity({ item }) {
  const { group, name, text, apply, facts, stages, choose, keep, dates, videos } = item;
  useTitle(name);
  return (
    <Layout>
      <PageHead title={name} text={text} back={[{ to: `/opportunities/${group}`, name: GROUPS[group].name }]} sign={<DateTile item={item} className="hidden sm:block" />}>
        <DateTile item={item} className="flex items-end justify-between sm:hidden" />
        <Button href={apply} {...outside} className="sm:self-start lg:self-end">
          Official website
          <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" className="-mr-1" />
        </Button>
      </PageHead>
      <PageBody>
        <Facts facts={facts} />
        <div className="mt-12 lg:mt-16"><Stages stages={stages} /></div>
        <div className="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-3 lg:gap-6">
          <Rows title="How they choose">{choose.map((line) => <li key={line} className={`text-pretty ${row}`}>{line}</li>)}</Rows>
          <Rows title="Keep ready">{keep.map((line) => <li key={line} className={`text-pretty ${row}`}>{line}</li>)}</Rows>
          <Rows title="Every year">
            {dates.map(({ when, what }) => (
              <li key={when} className={`grid grid-cols-[8.5rem_1fr] gap-4 ${row}`}>
                <span className="font-semibold">{when}</span>
                <span className="text-pretty">{what}</span>
              </li>
            ))}
          </Rows>
        </div>
        {Object.values(videos).some((list) => list.length > 0) && (
          <section className="mt-12 card rounded-3xl p-5 sm:p-8 lg:mt-16">
            <h2 className="wide mb-6 text-2xl font-semibold">Free videos</h2>
            <VideoColumns videos={videos} />
          </section>
        )}
      </PageBody>
    </Layout>
  );
}
