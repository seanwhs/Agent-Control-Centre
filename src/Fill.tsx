import { useState } from 'react';

const pattern = /\{\{\s*([\w-]+)\s*\}\}/g;
export const variables = (text: string) => [...new Set([...text.matchAll(pattern)].map(m => m[1]!))];

export default function Fill({ text, onCopy }: { text: string; onCopy: (filled: string) => void }) {
  const [values, setValues] = useState(new Map<string,string>());
  const names = variables(text);
  return (
    <div className="space-y-2 border-l-4 border-(--accent) pl-3">
      {names.map(n => <label key={n} className="block">{n}<input value={values.get(n) ?? ''} onChange={e => setValues(new Map(values).set(n, e.target.value))} /></label>)}
      <button disabled={names.some(n => !values.get(n))} onClick={() => onCopy(text.replace(pattern, (_, n: string) => values.get(n) ?? ''))}>Copy filled prompt</button>
    </div>
  );
}
