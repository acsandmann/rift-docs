// Draws shortcuts written in bold or in a table, such as Option–Shift–H, as keys. The words stay in the
// page for screen readers, search and copying; `styles/keycaps.css` shows the symbols.
export const modifiers = { Control: 'Control', Option: 'Alt', Shift: 'Shift', Command: 'Meta' };
export const named = {
  'Left Arrow': 'ArrowLeft', 'Right Arrow': 'ArrowRight', 'Up Arrow': 'ArrowUp', 'Down Arrow': 'ArrowDown', Equal: 'Equal', Minus: 'Minus', Slash: 'Slash', Comma: 'Comma',
  Space: 'Space', Return: 'Enter', Tab: 'Tab', 'Arrow key': 'Arrow',
};
const pattern = new RegExp(`((?:(?:${Object.keys(modifiers).join('|')})–)+)(${Object.keys(named).join('|')}|[A-Z0-9](?![\\w’]))(?: \\([^)]\\))?`, 'g');
const element = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const hidden = (value) => element('span', { className: ['sr-only'] }, [text(value)]);

export const keycaps = {
  name: 'rift-keycaps',
  text(node, context) {
    const parent = context.parent(node);
    if (!['strong', 'td'].includes(parent?.tagName)) return;
    const parts = [];
    let from = 0;
    for (const match of node.value.matchAll(pattern)) {
      const [all, held, key] = match;
      if (match.index > from) parts.push(text(node.value.slice(from, match.index)));
      const names = held.split('–').filter(Boolean);
      const caps = names.flatMap((name) => [element('kbd', { 'data-key': modifiers[name] }, [hidden(name)]), hidden('–')]);
      const code = named[key] ?? (/\d/.test(key) ? `Digit${key}` : `Key${key}`);
      caps.push(element('kbd', { 'data-key': code }, [named[key] ? hidden(key) : text(key)]));
      parts.push(element('span', { className: ['chord'] }, caps));
      from = match.index + all.length;
    }
    if (!parts.length) return;
    if (from < node.value.length) parts.push(text(node.value.slice(from)));
    context.replaceNode(node, parts);
  },
};
