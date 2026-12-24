import { kinds, type Item } from './lib/schemas';

const heading = { prompt:'Prompts', skill:'Skills', rule:'Rules', script:'Scripts' };

export default function Report({ items }: { items: Item[] }) {
  const groups = kinds.map(k => ({ k, list: items.filter(i => i.kind === k) })).filter(g => g.list.length);
  return (
    <article className="report hidden print:block">
      <section className="break-after-page">
        <h1 className="border-b-4 border-(--accent) pb-4 pt-24 text-4xl font-bold">Agent Control Center</h1>
        <p className="mt-4">Library report, {new Date().toLocaleDateString(undefined, { dateStyle:'long' })}. Items: {items.length}.</p>
        {groups.map(g => <div key={g.k} className="mt-8">
          <h2 className="text-lg font-semibold">{heading[g.k]} ({g.list.length})</h2>
          <ul>{g.list.map(i => <li key={i.id} className="border-b border-(--line) py-1">{i.title}</li>)}</ul>
        </div>)}
      </section>
      {groups.map(g => <section key={g.k}>
        <h2 className="mb-4 break-after-avoid border-b-2 border-(--accent) text-2xl font-bold text-(--accent)">{heading[g.k]}</h2>
        {g.list.map(i => <div key={i.id} className="mb-8 break-words">
          <div className="break-inside-avoid break-after-avoid">
            <h3 className="text-lg font-semibold">{i.title}</h3>
            {i.tags && <p className="text-sm">Tags: {i.tags}</p>}
            <p>{i.description}</p>
          </div>
          <pre className="mt-2 whitespace-pre-wrap border-l-4 border-(--line) pl-3 font-mono text-xs [overflow-wrap:anywhere]">{i.content}</pre>
        </div>)}
      </section>)}
    </article>
  );
}
