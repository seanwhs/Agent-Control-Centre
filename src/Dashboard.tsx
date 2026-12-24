import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import Fill, { variables } from './Fill';
import { download, fromFile } from './lib/files';
import Report from './Report';
import { useItems, useVersions } from './lib/api';
import { itemInput, kinds, type Item, type ItemInput } from './lib/schemas';

const blank: ItemInput = { kind:'prompt', title:'', description:'', tags:'', content:'', filename:'' };
export default function Dashboard() {
  const [editing, setEditing] = useState<string>();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [q, setQ] = useState('');
  const [view, setView] = useState('all');
  const [filling, setFilling] = useState<string>();
  useEffect(() => { const t = setTimeout(() => setQ(query), 300); return () => clearTimeout(t); }, [query]);
  const { list, save, remove, patch } = useItems(q, filter, view);
  const history = useVersions(editing);
  const copy = (id: string, text: string) => navigator.clipboard.writeText(text).then(() => { toast.success('Copied'); patch.mutate({ id, used: true }); }, () => toast.error('Copy failed'));
  const importFiles = async (files: File[]) => {
    for (const file of files) {
      try { await save.mutateAsync(await fromFile(file)); }
      catch { toast.error(`Could not import ${file.name}`); }
    }
  };
  const { register, handleSubmit, reset, formState:{ errors } } = useForm<ItemInput>({ resolver: zodResolver(itemInput), defaultValues: blank });
  const clear = () => { setEditing(undefined); reset(blank); };
  const edit = (i: Item) => { setEditing(i.id); reset(i); window.scrollTo(0,0); };
  const submit = handleSubmit(v => save.mutate({ ...v, id: editing }, { onSuccess: clear }));
  const shown = list.data?.pages.flat();

  return (
    <>
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] print:hidden">
      <form onSubmit={submit} className="space-y-3 self-start">
        <h2 className="text-lg font-semibold">{editing ? 'Edit item' : 'Add item'}</h2>
        <label className="block">Type<select {...register('kind')}>{kinds.map(k => <option key={k}>{k}</option>)}</select></label>
        <label className="block">Title<input {...register('title')} /></label>
        <label className="block">Description<input {...register('description')} /></label>
        <label className="block">Tags, comma separated<input {...register('tags')} /></label>
        <label className="block">Content<textarea rows={14} className="font-mono text-sm" spellCheck={false} {...register('content')} /></label>
        <p className="text-sm">In prompts, use {'{{name}}'} for blanks you fill in when copying. Don’t paste passwords or API keys.</p>
        {editing && <details><summary>Version history</summary>
          {history.isError ? <p role="alert">Could not load history.</p> : !history.data?.length ? <p>No earlier versions.</p> : history.data.map(v =>
            <details key={v.id} className="ml-3"><summary>{new Date(v.createdAt).toLocaleString()}, {v.title}</summary>
              <p>{v.description}</p><p>{v.tags}</p><pre className="overflow-x-auto text-sm">{v.content}</pre>
              <button type="button" onClick={() => { const current = shown?.find(i => i.id === editing); reset({ ...(current ?? blank), title: v.title, description: v.description, tags: v.tags, content: v.content }); toast.info('Loaded. Save item to restore it.'); }}>Restore this version</button>
            </details>)}
        </details>}
        {Object.entries(errors).map(([k,e]) => <p key={k} role="alert">{e.message}</p>)}
        <div className="flex gap-2">
          <button disabled={save.isPending}>Save item</button>
          {editing && <button type="button" onClick={clear}>Cancel</button>}
        </div>
      </form>
      <section className="min-w-0 space-y-3">
        <div className="flex gap-2">
          <input aria-label="Search" placeholder="Search" value={query} onChange={e => setQuery(e.target.value)} />
          <select aria-label="Type filter" className="max-w-32" value={filter} onChange={e => setFilter(e.target.value)}>{['all',...kinds].map(k => <option key={k}>{k}</option>)}</select>
        </div>
        <select aria-label="View" value={view} onChange={e => setView(e.target.value)}><option value="all">Newest</option><option value="favorites">Favorites</option><option value="recent">Recently used</option></select>
        <label className="block">Import files<input type="file" multiple disabled={save.isPending} onChange={e => { void importFiles([...(e.target.files ?? [])]); e.target.value = ''; }} /></label>
        <p className="text-sm">SKILL.md, rules files, scripts or text, up to 20,000 characters each.</p>
        <button disabled={!shown?.length} onClick={() => window.print()}>Export PDF report</button>
        <p className="text-sm">The report covers only the items loaded below.</p>
        {list.isPending ? <div aria-label="Loading" className="space-y-2">{[1,2,3].map(n => <div key={n} className="h-20 animate-pulse rounded bg-(--line)" />)}</div>
        : list.isError ? <p role="alert">{list.error.message} <button onClick={() => list.refetch()}>Retry</button></p>
        : !shown?.length ? (!q && filter === 'all' && view === 'all'
          ? <div className="space-y-2"><p>Your library is empty. Add an item with the form, import files, or start with an example.</p>
              <button disabled={save.isPending} onClick={() => save.mutate({ ...blank, title:'Example: follow-up email', content:'Write a short follow-up to {{client}} in a {{tone}} tone.' })}>Add example prompt</button></div>
          : <p>No matches. Change your search, type or view.</p>)
        : <ul className="divide-y divide-(--line) border-y border-(--line) bg-(--panel)">{shown.map(i =>
          <li key={i.id} className="space-y-2 p-3 break-words">
            <h3 className="font-semibold">{i.title}</h3>
            <small>{i.kind}{i.tags && `, tagged ${i.tags}`}</small>
            <p>{i.description}</p>
            <details><summary>View content</summary><pre className="overflow-x-auto text-sm">{i.content}</pre></details>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => i.kind === 'prompt' && variables(i.content).length ? setFilling(filling === i.id ? undefined : i.id) : copy(i.id, i.content)}>Copy</button>
              <button onClick={() => { download(i); patch.mutate({ id: i.id, used: true }); }}>Download</button>
              <button aria-pressed={i.favorite} disabled={patch.isPending} onClick={() => patch.mutate({ id: i.id, favorite: !i.favorite })}>{i.favorite ? 'Unfavorite' : 'Favorite'}</button>
              <button onClick={() => edit(i)}>Edit</button>
              <button disabled={remove.isPending} onClick={() => { if (window.confirm(`Delete ${i.title}?`)) remove.mutate(i.id, { onSuccess: () => { if (editing === i.id) clear(); } }); }}>Delete</button>
            </div>
            {filling === i.id && <Fill text={i.content} onCopy={t => copy(i.id, t)} />}
          </li>)}</ul>}
        {list.hasNextPage && <button disabled={list.isFetchingNextPage} onClick={() => list.fetchNextPage()}>Load more</button>}
      </section>
    </div>
    <Report items={shown ?? []} />
    </>
  );
}
