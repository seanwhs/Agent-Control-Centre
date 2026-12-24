const topics: [string, string][] = [
  ['Add an item', 'Choose a type, give it a title, paste the content and select Save item. Never paste passwords or API keys.'],
  ['Variables', 'In a prompt, write {{client}} or {{tone}}. For example: “Write to {{client}} in a {{tone}} voice.” Select Copy, fill in each blank, then select Copy filled prompt. Names can use letters, numbers, hyphens and underscores.'],
  ['Import files', 'SKILL.md becomes a skill. CLAUDE.md, AGENTS.md, .mdc and .cursorrules files become rules. .sh, .py, .js, .ts, .ps1, .rb and .sql files become scripts. Everything else becomes a prompt. Files can hold up to 20,000 characters, and importing a file twice makes two copies.'],
  ['Version history', 'Select Edit on an item, then open Version history to see up to 20 earlier versions. For example, to undo yesterday’s rewrite, open the older version, select Restore this version, then Save item.'],
  ['Find things', 'Search looks at titles, descriptions, tags and content. Use the type and view menus to show one type, favorites or recently used items.'],
  ['Export', 'Export PDF report covers the items loaded on screen. Select Load more until it disappears to include all matches, then choose Save as PDF in the print window.'],
];

export default function Help() {
  return (
    <div className="max-w-prose space-y-4">
      <h2 className="text-lg font-semibold">Help</h2>
      {topics.map(([title, text]) => <section key={title}><h3 className="font-semibold">{title}</h3><p>{text}</p></section>)}
    </div>
  );
}
