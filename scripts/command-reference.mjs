import fs from 'node:fs';
import path from 'node:path';
import { parse as parseToml } from 'smol-toml';
import { modifiers as modifierKeys, named as namedKeys } from '../src/keycaps.mjs';

// Lists every command that a shortcut can run. Names and arguments come from the
// `CommandCatalog` enums that also fill the Keyboard page in Rift Settings, and shortcuts come from
// rift.default.toml. config-docs.json supplies the descriptions. A command without one falls back to
// its Rust doc comment, then to its Settings label, so new commands always appear.
// `commandSections` follows the order of the bundled config. A command it doesn't mention goes beside its
// neighbor in Settings.

const snake = (name) => name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`).replace(/^_/, '');
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const code = (value) => `<code>${escape(value)}</code>`;
const hidden = (value) => `<span class="sr-only">${value}</span>`;
// Descriptions use only inline code and links.
const inline = (value) => escape(value)
  .replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((\S+?)\)/g, '<a href="$2">$1</a>');
const list = (values, word = 'or') => values.length < 3
  ? values.join(` ${word} `) : `${values.slice(0, -1).join(', ')}, ${word} ${values.at(-1)}`;

/** Split on top-level commas, ignoring those inside brackets and strings. */
function split(text) {
  const parts = []; let depth = 0; let start = 0; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '\\') i++; else if (c === '"') quoted = false; continue; }
    if (text.startsWith('//', i)) { i = text.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '"') quoted = true;
    else if ('([{<'.includes(c)) depth++;
    else if (')]}>'.includes(c)) depth--;
    else if (c === ',' && depth === 0) { parts.push(text.slice(start, i)); start = i + 1; }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** Separate the attributes and doc comments in front of an item from the item itself. */
function item(text) {
  const docs = []; const attrs = [];
  for (let rest = text.trim(); ;) {
    const doc = rest.match(/^\/\/\/ ?([^\n]*)\n\s*/);
    if (doc) { docs.push(doc[1].trim()); rest = rest.slice(doc[0].length); continue; }
    if (!rest.startsWith('#[')) return { docs: docs.join('\n').split('\n\n')[0].replaceAll('\n', ' '), attrs: attrs.join('\n'), rest };
    let depth = 0; let end = 1; let quoted = false;
    for (; end < rest.length; end++) {
      if (rest[end] === '"' && rest[end - 1] !== '\\') quoted = !quoted;
      if (quoted) continue;
      if (rest[end] === '[') depth++;
      if (rest[end] === ']' && --depth === 0) break;
    }
    attrs.push(rest.slice(0, end + 1)); rest = rest.slice(end + 1).trim();
  }
}

function commandsIn(type, defaultGroup) {
  return split(type.body).map((text) => {
    const { docs, attrs, rest } = item(text);
    const [, name, open, inner] = rest.match(/^(\w+)\s*(?:([({])([\s\S]*)[)}])?$/) ?? [];
    if (!name) throw new Error(`Cannot read command: ${rest}`);
    const attribute = (key) => attrs.match(new RegExp(`\\b${key}\\s*=\\s*(?:"([^"]*)"|(\\d+))`))?.slice(1).find((v) => v !== undefined);
    const fields = open ? split(inner).map((field) => {
      const { docs: fieldDocs, attrs: fieldAttrs, rest: declaration } = item(field);
      const [, fieldName, rust] = open === '{' ? declaration.match(/^(\w+)\s*:\s*([\s\S]+)$/) : [null, null, declaration];
      return { name: fieldName, rust, docs: fieldDocs, optional: rust.startsWith('Option<') || /serde\(default/.test(fieldAttrs) };
    }) : [];
    const label = snake(name).replaceAll('_', ' ');
    return {
      id: snake(name), docs, fields, skip: /command\(skip/.test(attrs),
      label: attribute('label') ?? label[0].toUpperCase() + label.slice(1),
      group: Number(attribute('group') ?? defaultGroup), order: Number(attribute('order') ?? 100),
    };
  }).filter((command) => !command.skip);
}

const keyNames = {
  Enter: 'Return', Left: 'Left Arrow', Right: 'Right Arrow', Up: 'Up Arrow', Down: 'Down Arrow',
};
const configNames = { Control: 'Ctrl', Option: 'Alt', Shift: 'Shift', Command: 'Meta' };

function readShortcut(key, combinations) {
  const parts = key.split('+').flatMap((part) => (combinations[part.trim()] ?? part).split('+')).map((part) => part.trim());
  const held = Object.keys(configNames).filter((name) => parts.slice(0, -1).includes(configNames[name]));
  const pressed = keyNames[parts.at(-1)] ?? parts.at(-1);
  if (held.length !== parts.length - 1) throw new Error(`Unknown modifier in the bundled shortcut ${key}`);
  if (pressed.length > 1 && !namedKeys[pressed]) throw new Error(`Add ${pressed} to src/keycaps.mjs`);
  return { held, pressed };
}

/** The same markup as src/keycaps.mjs. */
function drawShortcut({ held, pressed }) {
  const id = namedKeys[pressed] ?? (/\d/.test(pressed) ? `Digit${pressed}` : `Key${pressed}`);
  const modifiers = held.map((name) => `<kbd data-key="${modifierKeys[name]}">${hidden(name)}</kbd>${hidden('–')}`);
  return `<span class="chord">${modifiers.join('')}<kbd data-key="${id}">${namedKeys[pressed] ? hidden(pressed) : pressed}</kbd></span>`;
}

export function commandReference({ riftRoot, rustTypes, enumValues, copy }) {
  const read = (file) => fs.readFileSync(path.join(riftRoot, file), 'utf8');
  const protocol = rustTypes(read('crates/rift-protocol/src/commands.rs'));
  const other = 6; // The catalog's default section, Rift.
  const commands = [
    ...commandsIn(protocol.get('LayoutCommand'), 0),
    ...commandsIn(protocol.get('ReactorCommand'), other),
    ...commandsIn(rustTypes(read('src/actor/wm_controller.rs')).get('WmCmd'), other),
  ].sort((a, b) => a.group - b.group || a.order - b.order);

  const values = (rust) => rust === 'DisplaySelector' ? [...enumValues('Direction'), 'next', 'prev']
    : !/^(?:WorkspaceSelector|ExecCmd)$/.test(rust) ? enumValues(rust) : null;
  const describeValues = (rust) => rust === 'DisplaySelector'
    ? `Use ${list([...values(rust).map((v) => `\`${v}\``), 'an index from `0`', 'a display UUID'])}.`
    : values(rust) ? `Use ${list(values(rust).map((v) => `\`${v}\``))}.` : '';
  function example(rust) {
    const fixed = {
      DisplaySelector: '"next"', WorkspaceSelector: '0', usize: '0', f64: '0.05', i32: '1', String: '"default"',
      PathBuf: '"/path/to/layout.json"', ExecCmd: '"open -a Safari"', WindowId: '{ pid = 123, idx = 456 }',
    }[rust];
    const value = fixed ?? (enumValues(rust) && JSON.stringify(enumValues(rust)[0]));
    if (!value) throw new Error(`Add an example value for ${rust} to command-reference.mjs`);
    return value;
  }
  function toml({ id, fields }) {
    if (copy.commandExamples?.[id]) return copy.commandExamples[id];
    const required = fields.filter((field) => !field.optional);
    // Serde accepts a bare string only for commands without fields.
    if (!required.length) return fields.length ? `{ ${id} = {} }` : `"${id}"`;
    const value = required[0].name ? `{ ${required.map((f) => `${f.name} = ${example(f.rust)}`).join(', ')} }`
      : required.length > 1 ? `[${required.map((f) => example(f.rust)).join(', ')}]` : example(required[0].rust);
    return `{ ${id} = ${value} }`;
  }
  // The same structure as the CLI and settings references, in the theme's own markup.
  function entry(command) {
    const { id, docs, label, fields } = command;
    const sentence = (text) => /[.!]$/.test(text) ? text : `${text}.`;
    const forms = [toml(command), ...copy.commandForms?.[id] ?? []];
    for (const value of forms) parseToml(`command = ${value}`);

    const keys = bundled.get(id) ?? [];
    const shortcuts = keys.map((key) => `<div><dt>${key.value ?? 'Shortcut'}</dt><dd>${drawShortcut(key)}</dd></div>`).join('');

    // A command's only argument, unless its shortcuts already show every value.
    const argument = fields.length === 1 && !fields[0].name ? fields[0].rust : null;
    const accepted = argument && values(argument)?.some((value) => !keys.some((key) => key.value === value));

    const options = new Map(Object.entries(copy.commandOptions?.[id] ?? {}));
    for (const field of fields) if (field.name && !options.has(field.name)) options.set(field.name, field.docs);
    const parameters = [...options].map(([name, text]) => {
      const field = fields.find((entry) => entry.name === name);
      const rust = field?.rust.replace(/^Option<(.+)>$/, '$1');
      const description = [text && sentence(text), rust && describeValues(rust)].filter(Boolean).join(' ');
      return `<div><dt>${code(name)}</dt><dd>${description ? `<p>${inline(description)}</p>` : ''}</dd></div>`;
    });
    return [
      '<section class="apple-entry">',
      `### \`${id}\``,
      [
        `<p>${inline(sentence(copy.commands?.[id] ?? (docs || label)))}${argument === 'DisplaySelector' ? ` ${inline(describeValues(argument))}` : ''}</p>`,
        shortcuts && `<dl class="apple-meta">${shortcuts}</dl>`,
        `<pre class="apple-declaration"><code>${forms.map(escape).join('\n')}</code></pre>`,
        accepted && argument !== 'DisplaySelector' && `<p class="apple-label">Possible values</p>\n<ul class="apple-values">${values(argument).map((value) => `<li>${code(value)}</li>`).join('')}</ul>`,
        parameters.length && `<p class="apple-label">Options</p>\n<dl class="apple-parameters">\n${parameters.join('\n')}\n</dl>`,
      ].filter(Boolean).join('\n'),
      '</section>',
    ].join('\n\n');
  }

  const defaults = parseToml(read('rift.default.toml'));
  const bundled = new Map();
  for (const [key, value] of Object.entries(defaults.keys)) {
    const [id, argument] = typeof value === 'string' ? [value] : Object.entries(value)[0];
    if (!commands.some((command) => command.id === id)) throw new Error(`The bundled shortcut ${key} runs ${id}, which is missing from the command list`);
    if (!bundled.has(id)) bundled.set(id, []);
    bundled.get(id).push({
      ...readShortcut(key, defaults.modifier_combinations ?? {}),
      value: argument === undefined || typeof argument === 'object' ? undefined : String(argument),
    });
  }

  const sections = copy.commandSections.map((section) => ({ ...section, commands: [...section.commands] }));
  commands.forEach(({ id, group }, index) => {
    if (sections.some((section) => section.commands.includes(id))) return;
    const [before, after] = [commands[index - 1], commands[index + 1]].map((command) => command?.group === group ? command.id : null);
    const place = (neighbor) => sections.find((section) => section.commands.includes(neighbor))?.commands;
    if (place(before)) place(before).splice(place(before).indexOf(before) + 1, 0, id);
    else if (place(after)) place(after).splice(place(after).indexOf(after), 0, id);
    else throw new Error(`Add ${id} to commandSections in config-docs.json`);
  });
  const byId = new Map(commands.map((command) => [command.id, command]));

  const markdown = sections.map((section) => {
    const entries = section.commands.filter((id) => byId.has(id)).map((id) => entry(byId.get(id)));
    if (!entries.length) return '';
    return [`## ${section.title}`, section.note, ...entries].filter(Boolean).join('\n\n');
  }).filter(Boolean).join('\n\n');
  return { markdown, count: commands.length };
}
