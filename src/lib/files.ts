import { itemInput, type Item, type ItemInput } from './schemas';

export async function fromFile(file: File): Promise<ItemInput> {
  const content = await file.text();
  const n = file.name.toLowerCase();
  const kind = n === 'skill.md' ? 'skill' : /(\.mdc|\.cursorrules|^claude\.md|^agents\.md)$/.test(n) ? 'rule' : /\.(sh|py|js|ts|ps1|rb|sql)$/.test(n) ? 'script' : 'prompt';
  const meta = (key: string) => content.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1].match(new RegExp(`^${key}:[ \t]*(.+)$`,'m'))?.[1].trim();
  return itemInput.parse({ kind, filename: file.name, title: (meta('name') ?? file.name).slice(0,120), description: (meta('description') ?? '').slice(0,300), tags:'', content });
}
export function download(item: Item) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([item.content]));
  a.download = item.filename || `${item.title.replace(/[^\w-]+/g,'-')}.${item.kind === 'script' ? 'txt' : 'md'}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
