import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const here = path.dirname(fileURLToPath(import.meta.url));
const docsRoot = path.resolve(here, '..');
const riftRoot = process.env.RIFT_ROOT ? path.resolve(process.env.RIFT_ROOT) : path.resolve(docsRoot, '..');
const cliSourcePath = path.join(riftRoot, 'src/bin/rift-cli.rs');
const verifyAgainstBinary = process.argv.includes('--verify') || process.env.RIFT_CLI_VERIFY === '1';

function toKebabCase(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replaceAll('_', '-')
    .toLowerCase();
}

function unescapeRustString(raw) {
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] !== '\\') {
      out += raw[i];
      continue;
    }
    const next = raw[++i];
    if (next === 'n') out += '\n';
    else if (next === 'r') out += '\r';
    else if (next === 't') out += '\t';
    else if (next === '\\' || next === '"' || next === '\'') out += next;
    else out += `\\${next}`;
  }
  return out;
}

function tokenizeRust(source) {
  const tokens = [];
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === '/' && source[i + 1] === '/') {
      const start = i;
      i += 2;
      while (i < n && source[i] !== '\n') i += 1;
      const text = source.slice(start, i);
      if (text.startsWith('///') && !text.startsWith('////')) {
        tokens.push({ type: 'doc', value: text.slice(3) });
      }
      continue;
    }
    if (ch === '/' && source[i + 1] === '*') {
      i += 2;
      let depth = 1;
      while (i < n && depth > 0) {
        if (source[i] === '/' && source[i + 1] === '*') {
          depth += 1;
          i += 2;
        } else if (source[i] === '*' && source[i + 1] === '/') {
          depth -= 1;
          i += 2;
        } else {
          i += 1;
        }
      }
      continue;
    }
    if (ch === 'r' && (source[i + 1] === '"' || source[i + 1] === '#')) {
      let hashes = 0;
      let j = i + 1;
      while (source[j] === '#') {
        hashes += 1;
        j += 1;
      }
      if (source[j] === '"') {
        j += 1;
        const close = `"${'#'.repeat(hashes)}`;
        const end = source.indexOf(close, j);
        if (end === -1) throw new Error(`Unterminated raw string in ${cliSourcePath}`);
        tokens.push({ type: 'string', value: source.slice(j, end) });
        i = end + close.length;
        continue;
      }
    }
    if (ch === '"') {
      let j = i + 1;
      while (j < n && source[j] !== '"') {
        if (source[j] === '\\') j += 1;
        j += 1;
      }
      if (j >= n) throw new Error(`Unterminated string literal in ${cliSourcePath}`);
      tokens.push({ type: 'string', value: unescapeRustString(source.slice(i + 1, j)) });
      i = j + 1;
      continue;
    }
    if (ch === '\'') {
      // Character literal (e.g. 'x' or '\n') or lifetime ('a)
      if (source[i + 1] === '\\' && source[i + 3] === '\'') {
        tokens.push({ type: 'char', value: unescapeRustString(source.slice(i + 1, i + 3)) });
        i += 4;
        continue;
      }
      if (i + 2 < n && source[i + 2] === '\'' && source[i + 1] !== '\'') {
        tokens.push({ type: 'char', value: source[i + 1] });
        i += 3;
        continue;
      }
      tokens.push({ type: 'punct', value: ch });
      i += 1;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_]/.test(source[j])) j += 1;
      tokens.push({ type: 'ident', value: source.slice(i, j) });
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[0-9A-Za-z_.]/.test(source[j])) j += 1;
      tokens.push({ type: 'number', value: source.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === ':' && source[i + 1] === ':') {
      tokens.push({ type: 'punct', value: '::' });
      i += 2;
      continue;
    }
    tokens.push({ type: 'punct', value: ch });
    i += 1;
  }
  return tokens;
}

function formatDocSummary(docLines) {
  if (!docLines.length) return '';
  const cleaned = docLines.map((line) => (line.startsWith(' ') ? line.slice(1) : line).trimEnd());
  const firstParagraph = [];
  for (const line of cleaned) {
    if (!line.trim()) {
      if (firstParagraph.length) break;
      continue;
    }
    firstParagraph.push(line.trim());
  }
  const summary = firstParagraph.join(' ').replace(/\s+/g, ' ').trim();
  // Clap strips a single trailing period from doc comment summaries.
  return summary.endsWith('.') && !summary.endsWith('..') ? summary.slice(0, -1) : summary;
}

function skipBalanced(tokens, index, open, close) {
  let depth = 0;
  let i = index;
  while (i < tokens.length) {
    if (tokens[i].type === 'punct' && tokens[i].value === open) depth += 1;
    else if (tokens[i].type === 'punct' && tokens[i].value === close) {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
    i += 1;
  }
  throw new Error(`Unclosed '${open}' while parsing ${cliSourcePath}`);
}

function splitTopLevel(tokens, delimiter = ',') {
  const groups = [];
  let current = [];
  let depth = 0;
  for (const token of tokens) {
    if (token.type === 'punct' && (token.value === '(' || token.value === '[' || token.value === '{' || token.value === '<')) {
      depth += 1;
      current.push(token);
    } else if (token.type === 'punct' && (token.value === ')' || token.value === ']' || token.value === '}' || token.value === '>')) {
      depth -= 1;
      current.push(token);
    } else if (depth === 0 && token.type === 'punct' && token.value === delimiter) {
      if (current.length) groups.push(current);
      current = [];
    } else {
      current.push(token);
    }
  }
  if (current.length) groups.push(current);
  return groups;
}

function parseMetaArgs(tokens) {
  const entries = [];
  for (const part of splitTopLevel(tokens, ',')) {
    const key = part[0]?.value;
    if (!key) continue;
    if (part.length === 1) {
      entries.push({ key, value: true, tokens: [] });
    } else if (part[1].type === 'punct' && part[1].value === '=') {
      entries.push({ key, value: part.slice(2), tokens: part.slice(2) });
    } else if (part[1].type === 'punct' && part[1].value === '(') {
      entries.push({ key, call: part.slice(2, -1), tokens: part.slice(2, -1) });
    } else {
      throw new Error(`Unsupported clap attribute syntax near '${part.map((t) => t.value).join(' ')}' in ${cliSourcePath}`);
    }
  }
  return entries;
}

function tokensToString(tokens) {
  return tokens.map((token) => (token.type === 'string' ? JSON.stringify(token.value) : token.value)).join('');
}

function parseAttributesAndDocs(tokens, start) {
  const docs = [];
  const attrs = [];
  let i = start;
  while (i < tokens.length) {
    if (tokens[i].type === 'doc') {
      docs.push(tokens[i].value);
      i += 1;
      continue;
    }
    if (tokens[i].type === 'punct' && tokens[i].value === '#' && tokens[i + 1]?.value === '[') {
      const end = skipBalanced(tokens, i + 1, '[', ']');
      const inner = tokens.slice(i + 2, end - 1);
      const name = inner[0]?.value;
      if (inner[1]?.value === '(' && inner.at(-1)?.value === ')') {
        attrs.push({ name, args: parseMetaArgs(inner.slice(2, -1)), raw: inner });
      } else {
        attrs.push({ name, args: [], raw: inner });
      }
      i = end;
      continue;
    }
    break;
  }
  return { docs, attrs, next: i };
}

function parseFieldsBlock(tokens, start, end) {
  const fields = [];
  let i = start;
  while (i < end) {
    const { docs, attrs, next } = parseAttributesAndDocs(tokens, i);
    i = next;
    if (i >= end) break;
    if (tokens[i].type === 'ident' && tokens[i].value === 'pub') {
      i += 1;
      if (tokens[i]?.value === '(') i = skipBalanced(tokens, i, '(', ')');
    }
    const name = tokens[i].value;
    i += 1;
    if (tokens[i]?.value !== ':') throw new Error(`Expected ':' after field '${name}' in ${cliSourcePath}`);
    i += 1;
    const typeStart = i;
    let depth = 0;
    while (i < end) {
      const val = tokens[i].value;
      if (tokens[i].type === 'punct' && (val === '<' || val === '(' || val === '[')) depth += 1;
      else if (tokens[i].type === 'punct' && (val === '>' || val === ')' || val === ']')) depth -= 1;
      else if (depth === 0 && tokens[i].type === 'punct' && val === ',') break;
      i += 1;
    }
    const type = tokens.slice(typeStart, i).map((t) => t.value).join('');
    fields.push({ name, type, docs, attrs });
    if (tokens[i]?.value === ',') i += 1;
  }
  return fields;
}

function parseEnumVariants(tokens, start, end) {
  const variants = [];
  let i = start;
  while (i < end) {
    const { docs, attrs, next } = parseAttributesAndDocs(tokens, i);
    i = next;
    if (i >= end) break;
    const name = tokens[i].value;
    i += 1;
    let fields = [];
    if (tokens[i]?.value === '{') {
      const close = skipBalanced(tokens, i, '{', '}');
      fields = parseFieldsBlock(tokens, i + 1, close - 1);
      i = close;
    } else if (tokens[i]?.value === '(') {
      const close = skipBalanced(tokens, i, '(', ')');
      const tupleParts = splitTopLevel(tokens.slice(i + 1, close - 1), ',');
      fields = tupleParts.map((part, idx) => {
        const parsed = parseAttributesAndDocs(part, 0);
        const type = part.slice(parsed.next).map((t) => t.value).join('');
        return { name: `arg${idx}`, type, docs: parsed.docs, attrs: parsed.attrs, tuple: true };
      });
      i = close;
    }
    variants.push({ name, fields, docs, attrs });
    if (tokens[i]?.value === ',') i += 1;
  }
  return variants;
}

function parseRustCliSource(source) {
  const tokens = tokenizeRust(source);
  const items = new Map();
  let i = 0;
  while (i < tokens.length) {
    const { docs, attrs, next } = parseAttributesAndDocs(tokens, i);
    i = next;
    if (i >= tokens.length) break;

    if (tokens[i].type === 'ident' && tokens[i].value === 'pub') {
      i += 1;
      if (tokens[i]?.value === '(') i = skipBalanced(tokens, i, '(', ')');
    }

    const keyword = tokens[i]?.type === 'ident' ? tokens[i].value : null;
    if (keyword === 'struct' || keyword === 'enum') {
      const name = tokens[i + 1]?.value;
      const derives = new Set(
        attrs
          .filter((attr) => attr.name === 'derive')
          .flatMap((attr) => attr.args.map((arg) => arg.key.split('::').at(-1))),
      );
      let j = i + 2;
      while (j < tokens.length && tokens[j].value !== '{' && tokens[j].value !== ';' && tokens[j].value !== '(') j += 1;
      if (tokens[j]?.value === '{') {
        const close = skipBalanced(tokens, j, '{', '}');
        if (derives.has('Parser') || derives.has('Subcommand') || derives.has('Args') || derives.has('ValueEnum')) {
          items.set(name, {
            kind: keyword,
            name,
            derives,
            docs,
            attrs,
            ...(keyword === 'struct'
              ? { fields: parseFieldsBlock(tokens, j + 1, close - 1) }
              : { variants: parseEnumVariants(tokens, j + 1, close - 1) }),
          });
        }
        i = close;
        continue;
      }
      if (tokens[j]?.value === '(') {
        j = skipBalanced(tokens, j, '(', ')');
      }
      if (tokens[j]?.value === ';') i = j + 1;
      else i = j;
      continue;
    }

    // Skip non-CLI top-level items (fn, impl, mod, use, const, type, etc.).
    if (tokens[i].value === '{') {
      i = skipBalanced(tokens, i, '{', '}');
    } else if (tokens[i].value === '(') {
      i = skipBalanced(tokens, i, '(', ')');
    } else if (tokens[i].value === '[') {
      i = skipBalanced(tokens, i, '[', ']');
    } else {
      i += 1;
    }
  }
  return items;
}

// The CLI can borrow clap types from the rift_wm library, such as `use rift_wm::sys::service::ServiceCommands`.
// Add the ones it imports, so moving a type out of rift-cli.rs doesn't break the reference.
function addImportedItems(source, items) {
  for (const [, modulePath, group, single] of source.matchAll(/^use rift_wm::((?:\w+::)*)(?:\{([^{}]*)\}|(\w+));/gm)) {
    const names = (group ?? single).split(',').map((name) => name.trim()).filter((name) => name && !items.has(name));
    const parts = modulePath.split('::').filter(Boolean);
    if (!names.length || !parts.length) continue;
    const base = path.join(riftRoot, 'src', ...parts);
    const file = [`${base}.rs`, path.join(base, 'mod.rs')].find((candidate) => fs.existsSync(candidate));
    if (!file) continue;
    const text = fs.readFileSync(file, 'utf8');
    if (!/derive\([^)]*\b(?:Subcommand|Args|ValueEnum)\b/.test(text)) continue;
    const imported = parseRustCliSource(text);
    for (const name of names) {
      if (imported.has(name)) items.set(name, imported.get(name));
    }
  }
}

const KNOWN_ARG_KEYS = new Set([
  'short', 'long', 'value_name', 'value_enum', 'default_value', 'default_value_t',
  'action', 'visible_alias', 'visible_aliases', 'alias', 'aliases',
  'conflicts_with', 'conflicts_with_all', 'requires', 'requires_all',
  'allow_hyphen_values', 'required', 'hide', 'help', 'long_help',
]);
const KNOWN_COMMAND_KEYS = new Set([
  'name', 'about', 'long_about', 'version', 'author', 'subcommand', 'flatten',
  'visible_alias', 'visible_aliases', 'alias', 'aliases', 'hide', 'next_help_heading',
  'disable_help_subcommand', 'propagate_version', 'arg_required_else_help',
]);
const KNOWN_GROUP_KEYS = new Set(['id', 'required', 'multiple', 'skip']);

function stringValue(tokens, context) {
  if (tokens.length === 1 && tokens[0].type === 'string') return tokens[0].value;
  throw new Error(`Expected string literal for ${context} in ${cliSourcePath}`);
}

function charValue(tokens, context) {
  if (tokens.length === 1 && tokens[0].type === 'char') return tokens[0].value;
  throw new Error(`Expected char literal for ${context} in ${cliSourcePath}`);
}

function boolValue(tokens, context) {
  if (tokens.length === 1 && (tokens[0].value === 'true' || tokens[0].value === 'false')) {
    return tokens[0].value === 'true';
  }
  throw new Error(`Expected boolean literal for ${context} in ${cliSourcePath}`);
}

function stringListValue(tokens, context) {
  if (tokens[0]?.value === '[' && tokens.at(-1)?.value === ']') {
    return splitTopLevel(tokens.slice(1, -1), ',').map((item) => stringValue(item, context));
  }
  throw new Error(`Expected string array for ${context} in ${cliSourcePath}`);
}

function unwrapGeneric(type, wrapper) {
  const prefix = `${wrapper}<`;
  if (type.startsWith(prefix) && type.endsWith('>')) {
    return type.slice(prefix.length, -1);
  }
  return null;
}

function resolveValueEnumValues(enumItem) {
  return enumItem.variants
    .filter((variant) => !variant.attrs.some((attr) => attr.name === 'value' && attr.args.some((a) => a.key === 'skip')))
    .map((variant) => {
      for (const attr of variant.attrs) {
        if (attr.name !== 'value') continue;
        const explicit = attr.args.find((arg) => arg.key === 'name');
        if (explicit) return stringValue(explicit.value, `value(name) on ${enumItem.name}::${variant.name}`);
      }
      return toKebabCase(variant.name);
    });
}

function parseGroupAttr(attrs) {
  const groupAttr = attrs.find((attr) => attr.name === 'group');
  if (!groupAttr) return null;
  const group = { required: false, multiple: true };
  for (const arg of groupAttr.args) {
    if (!KNOWN_GROUP_KEYS.has(arg.key)) {
      throw new Error(`Unsupported #[group(${arg.key})] attribute in ${cliSourcePath}`);
    }
    if (arg.key === 'required') group.required = arg.value === true ? true : boolValue(arg.value, 'group(required)');
    if (arg.key === 'multiple') group.multiple = arg.value === true ? true : boolValue(arg.value, 'group(multiple)');
  }
  return group;
}

function parseCommandAttrs(attrs, context) {
  const info = { name: null, about: null, version: false, hide: false, subcommand: false, flatten: false };
  for (const attr of attrs) {
    if (attr.name !== 'command') continue;
    for (const arg of attr.args) {
      if (!KNOWN_COMMAND_KEYS.has(arg.key)) {
        throw new Error(`Unsupported #[command(${arg.key})] on ${context} in ${cliSourcePath}`);
      }
      if (arg.key === 'name') info.name = stringValue(arg.value, `command(name) on ${context}`);
      if (arg.key === 'about') info.about = stringValue(arg.value, `command(about) on ${context}`);
      if (arg.key === 'version') info.version = true;
      if (arg.key === 'hide') info.hide = arg.value === true ? true : boolValue(arg.value, `command(hide) on ${context}`);
      if (arg.key === 'subcommand') info.subcommand = true;
      if (arg.key === 'flatten') info.flatten = true;
    }
  }
  return info;
}

function parseArgField(field, items, group) {
  const config = {
    short: null,
    long: null,
    valueName: null,
    valueEnum: false,
    defaultValue: null,
    action: null,
    visibleAliases: [],
    requiredOverride: null,
    hide: false,
    help: null,
  };

  for (const attr of field.attrs) {
    if (attr.name !== 'arg') continue;
    for (const arg of attr.args) {
      if (!KNOWN_ARG_KEYS.has(arg.key)) {
        throw new Error(`Unsupported #[arg(${arg.key})] on field '${field.name}' in ${cliSourcePath}`);
      }
      if (arg.key === 'long') {
        config.long = arg.value === true ? toKebabCase(field.name) : stringValue(arg.value, `arg(long) on ${field.name}`);
      } else if (arg.key === 'short') {
        config.short = arg.value === true ? field.name[0] : charValue(arg.value, `arg(short) on ${field.name}`);
      } else if (arg.key === 'value_name') {
        config.valueName = stringValue(arg.value, `arg(value_name) on ${field.name}`);
      } else if (arg.key === 'value_enum') {
        config.valueEnum = true;
      } else if (arg.key === 'default_value') {
        config.defaultValue = stringValue(arg.value, `arg(default_value) on ${field.name}`);
      } else if (arg.key === 'default_value_t') {
        if (arg.value === true) {
          if (field.type === 'bool') config.defaultValue = 'false';
          else if (/^(?:[iu](?:8|16|32|64|128|size)|f(?:32|64))$/.test(field.type)) config.defaultValue = '0';
          else throw new Error(`Unsupported implicit default_value_t on '${field.name}: ${field.type}' in ${cliSourcePath}`);
          continue;
        }
        const expr = tokensToString(arg.value);
        if (expr.includes('::')) {
          const [enumName, variantName] = expr.split('::');
          const enumItem = items.get(enumName);
          if (enumItem?.derives.has('ValueEnum')) {
            const variant = enumItem.variants.find((v) => v.name === variantName);
            if (!variant) throw new Error(`Unknown ValueEnum variant ${expr} in ${cliSourcePath}`);
            const explicit = variant.attrs
              .filter((a) => a.name === 'value')
              .flatMap((a) => a.args)
              .find((a) => a.key === 'name');
            config.defaultValue = explicit ? stringValue(explicit.value, `value(name) on ${expr}`) : toKebabCase(variantName);
          } else {
            throw new Error(`Unsupported default_value_t expression '${expr}' on ${field.name} in ${cliSourcePath}`);
          }
        } else if (arg.value.length === 1 && (arg.value[0].type === 'number' || arg.value[0].value === 'true' || arg.value[0].value === 'false')) {
          config.defaultValue = arg.value[0].value;
        } else if (arg.value.length === 1 && arg.value[0].type === 'string') {
          config.defaultValue = arg.value[0].value;
        } else {
          throw new Error(`Unsupported default_value_t expression '${expr}' on ${field.name} in ${cliSourcePath}`);
        }
      } else if (arg.key === 'action') {
        config.action = tokensToString(arg.value).split('::').at(-1);
      } else if (arg.key === 'visible_alias') {
        config.visibleAliases.push(stringValue(arg.value, `arg(visible_alias) on ${field.name}`));
      } else if (arg.key === 'visible_aliases') {
        config.visibleAliases.push(...stringListValue(arg.value, `arg(visible_aliases) on ${field.name}`));
      } else if (arg.key === 'required') {
        config.requiredOverride = arg.value === true ? true : boolValue(arg.value, `arg(required) on ${field.name}`);
      } else if (arg.key === 'hide') {
        config.hide = arg.value === true ? true : boolValue(arg.value, `arg(hide) on ${field.name}`);
      } else if (arg.key === 'help') {
        config.help = stringValue(arg.value, `arg(help) on ${field.name}`);
      }
    }
  }

  if (config.hide) return null;

  const optionInner = unwrapGeneric(field.type, 'Option');
  const vecInner = unwrapGeneric(optionInner ?? field.type, 'Vec');
  const baseType = vecInner ?? optionInner ?? field.type;
  const isOptionType = optionInner !== null;
  const isVecType = vecInner !== null;
  const isOption = config.long !== null || config.short !== null;
  const isFlag = isOption && baseType === 'bool' && config.action !== 'Set' && !isOptionType && !isVecType;
  const valueName = config.valueName || field.name.toUpperCase();

  const required = config.requiredOverride !== null
    ? config.requiredOverride
    : (!isOptionType && !isVecType && !isFlag && config.defaultValue === null);

  let possibleValues = null;
  if (config.valueEnum || items.get(baseType)?.derives.has('ValueEnum')) {
    const enumItem = items.get(baseType);
    if (!enumItem) throw new Error(`Unknown ValueEnum type '${baseType}' on field '${field.name}' in ${cliSourcePath}`);
    possibleValues = resolveValueEnumValues(enumItem);
  } else if (baseType === 'bool' && !isFlag) {
    possibleValues = ['true', 'false'];
  }

  const baseDesc = config.help ?? formatDocSummary(field.docs);
  const descParts = [];
  if (baseDesc) descParts.push(baseDesc);
  if (config.defaultValue !== null) descParts.push(`[default: ${config.defaultValue}]`);
  if (possibleValues) descParts.push(`[possible values: ${possibleValues.join(', ')}]`);
  if (config.visibleAliases.length) {
    const rendered = config.visibleAliases.map((alias) => (isOption ? `--${alias}` : alias)).join(', ');
    descParts.push(`[aliases: ${rendered}]`);
  }
  const description = descParts.join(' ');

  let label;
  let usageToken;
  if (isOption) {
    const flags = [config.short ? `-${config.short}` : null, config.long ? `--${config.long}` : null].filter(Boolean).join(', ');
    label = isFlag ? flags : `${flags} <${valueName}>`;
    const primaryFlag = config.long ? `--${config.long}` : `-${config.short}`;
    usageToken = isFlag ? primaryFlag : `${primaryFlag} <${valueName}>`;
  } else {
    const wrapped = required ? `<${valueName}>` : `[${valueName}]`;
    label = isVecType ? `${wrapped}...` : wrapped;
    usageToken = label;
  }

  return {
    kind: isOption ? 'option' : 'arg',
    label,
    usageToken,
    groupToken: isOption ? usageToken : valueName,
    description,
    required,
    group,
  };
}

function expandFields(fields, items, inheritedGroup = null) {
  const expanded = [];
  const requiredGroups = [];
  let subcommandField = null;

  for (const field of fields) {
    const cmdInfo = parseCommandAttrs(field.attrs, `field '${field.name}'`);
    if (cmdInfo.subcommand) {
      subcommandField = field;
      continue;
    }
    if (cmdInfo.flatten) {
      const targetName = unwrapGeneric(field.type, 'Option') ?? field.type;
      const target = items.get(targetName);
      if (!target || target.kind !== 'struct') {
        throw new Error(`Cannot resolve flattened Args struct '${targetName}' in ${cliSourcePath}`);
      }
      const structGroup = parseGroupAttr(target.attrs);
      const group = structGroup ? { ...structGroup, members: [] } : inheritedGroup;
      const nested = expandFields(target.fields, items, group);
      expanded.push(...nested.expanded);
      if (structGroup?.required && group.members.length) {
        requiredGroups.push(group);
      }
      requiredGroups.push(...nested.requiredGroups);
      if (nested.subcommandField) subcommandField = nested.subcommandField;
      continue;
    }
    const parsed = parseArgField(field, items, inheritedGroup);
    if (parsed) {
      expanded.push(parsed);
      if (inheritedGroup) inheritedGroup.members.push(parsed);
    }
  }

  return { expanded, requiredGroups, subcommandField };
}

function buildUsage(rootName, parts, expanded, requiredGroups, hasSubcommands, subcommandOptional) {
  const tokens = [rootName, ...parts];
  const requiredGroupMembers = new Set(requiredGroups.flatMap((group) => group.members));

  const hasOptionalOption = expanded.some(
    (item) => item.kind === 'option' && !item.required && !requiredGroupMembers.has(item),
  );
  if (hasOptionalOption) tokens.push('[OPTIONS]');

  for (const item of expanded) {
    if (item.kind === 'option' && item.required && !requiredGroupMembers.has(item)) {
      tokens.push(item.usageToken);
    }
  }

  for (const group of requiredGroups) {
    tokens.push(`<${group.members.map((member) => member.groupToken).join('|')}>`);
  }

  for (const item of expanded) {
    if (item.kind === 'arg' && !requiredGroupMembers.has(item)) {
      tokens.push(item.usageToken);
    }
  }

  if (hasSubcommands) {
    tokens.push(subcommandOptional ? '[COMMAND]' : '<COMMAND>');
  }

  return tokens.join(' ');
}

function collectFromRustSource(sourcePath) {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Cannot find Rift CLI source at ${sourcePath}`);
  }
  const source = fs.readFileSync(sourcePath, 'utf8');
  const items = parseRustCliSource(source);
  addImportedItems(source, items);
  const rootStruct = [...items.values()].find((item) => item.kind === 'struct' && item.derives.has('Parser'));
  if (!rootStruct) {
    throw new Error(`Cannot find #[derive(Parser)] struct in ${sourcePath}`);
  }

  const rootCmd = parseCommandAttrs(rootStruct.attrs, rootStruct.name);
  const rootName = rootCmd.name || 'rift-cli';
  const collected = [];

  function walkCommand(parts, description, fields, depth, hasVersion = false) {
    const { expanded, requiredGroups, subcommandField } = expandFields(fields, items);
    const subcommandOptional = subcommandField ? unwrapGeneric(subcommandField.type, 'Option') !== null : false;
    const subcommandEnumName = subcommandField
      ? (unwrapGeneric(subcommandField.type, 'Option') ?? subcommandField.type)
      : null;
    const subcommandEnum = subcommandEnumName ? items.get(subcommandEnumName) : null;
    if (subcommandField && (!subcommandEnum || subcommandEnum.kind !== 'enum')) {
      throw new Error(`Cannot resolve #[derive(Subcommand)] enum '${subcommandEnumName}' in ${sourcePath}`);
    }

    const visibleVariants = subcommandEnum
      ? subcommandEnum.variants.filter((variant) => !parseCommandAttrs(variant.attrs, `${subcommandEnum.name}::${variant.name}`).hide)
      : [];
    const childNames = visibleVariants.map((variant) => {
      const info = parseCommandAttrs(variant.attrs, `${subcommandEnum.name}::${variant.name}`);
      return info.name || toKebabCase(variant.name);
    });

    const options = expanded.filter((item) => item.kind === 'option').map(({ label, description: desc }) => ({ label, description: desc }));
    if (hasVersion) options.push({ label: '-V, --version', description: 'Print version' });

    const command = {
      parts,
      usage: buildUsage(rootName, parts, expanded, requiredGroups, Boolean(subcommandEnum), subcommandOptional),
      description,
      arguments_: expanded.filter((item) => item.kind === 'arg').map(({ label, description: desc }) => ({ label, description: desc })),
      options,
      children: childNames,
    };
    collected.push(command);

    if (depth >= 3 || !subcommandEnum) return;
    for (const variant of visibleVariants) {
      const info = parseCommandAttrs(variant.attrs, `${subcommandEnum.name}::${variant.name}`);
      const childName = info.name || toKebabCase(variant.name);
      const childDescription = info.about ?? formatDocSummary(variant.docs);
      walkCommand([...parts, childName], childDescription, variant.fields, depth + 1, info.version);
    }
  }

  walkCommand([], rootCmd.about ?? formatDocSummary(rootStruct.docs), rootStruct.fields, 0, rootCmd.version);
  return { commands: collected, sourceLabel: sourcePath };
}

// Binary-based collection is retained for explicit RIFT_CLI overrides and --verify checks.
function section(text, name) {
  const match = text.match(new RegExp(`(?:^|\\n)${name}:\\n([\\s\\S]*?)(?=\\n\\n[A-Z][A-Za-z ]+:|$)`));
  return match?.[1] || '';
}

function rows(text) {
  return text.split('\n').flatMap((line) => {
    const match = line.match(/^\s{2,}(\S+(?:\s+<[^>]+>)?)(?:\s{2,}(.*))?$/);
    return match ? [{ label: match[1].trim(), description: (match[2] || '').trim() }] : [];
  });
}

function detailRows(text) {
  const output = [];
  for (const line of text.split('\n')) {
    const entry = line.trimEnd().match(/^\s{2,}((?:--?.+?|<[^>]+>|\[[A-Z0-9_|-]+\](?:\.\.\.)?))(?:\s{2,}(\S.*))?$/);
    if (entry) {
      output.push({ label: entry[1].trim(), description: (entry[2] || '').trim() });
      continue;
    }
    const continuation = line.match(/^\s{4,}(\S.*)$/);
    if (continuation && output.length) {
      output.at(-1).description = [output.at(-1).description, continuation[1].trim()].filter(Boolean).join(' ');
    }
  }
  return output;
}

function commandNames(text) {
  return rows(section(text, 'Commands'))
    .map((row) => row.label.split(/\s/)[0])
    .filter((name) => name !== 'help');
}

async function collectFromBinary(executable) {
  const concurrency = Math.max(1, Number.parseInt(process.env.RIFT_CLI_HELP_CONCURRENCY || '8', 10) || 8);
  let active = 0;
  const waiters = [];
  async function withSlot(task) {
    if (active >= concurrency) await new Promise((resolve) => waiters.push(resolve));
    active += 1;
    try {
      return await task();
    } finally {
      active -= 1;
      waiters.shift()?.();
    }
  }
  async function parseHelp(parts) {
    const { stdout } = await withSlot(() => execFileAsync(executable, [...parts, '--help'], {
      encoding: 'utf8',
      maxBuffer: 1024 * 1024,
    }));
    const text = stdout.trim();
    const usage = text.match(/(?:^|\n)Usage: (.+)/)?.[1] || `rift-cli ${parts.join(' ')}`;
    const description = text.startsWith('Usage:') ? '' : text.split('\n\n')[0].replace(/\s+/g, ' ').trim();
    const arguments_ = detailRows(section(text, 'Arguments'));
    const options = detailRows(section(text, 'Options')).filter((row) => !`${row.label} ${row.description}`.includes('--help'));
    return { parts, usage, description, arguments_, options, children: commandNames(text) };
  }
  async function collect(parts = [], depth = 0) {
    const command = await parseHelp(parts);
    if (depth >= 3) return [command];
    const children = await Promise.all(command.children.map((child) => collect([...parts, child], depth + 1)));
    return [command, ...children.flat()];
  }
  return { commands: await collect(), sourceLabel: executable };
}

function resolveBinaryForVerify() {
  if (process.env.RIFT_CLI) return path.resolve(process.env.RIFT_CLI);
  const cargoProfile = process.env.RIFT_CLI_PROFILE || 'debug';
  const candidate = path.join(process.env.CARGO_TARGET_DIR || path.join(riftRoot, 'target'), cargoProfile, 'rift-cli');
  if (!fs.existsSync(candidate)) {
    const profileArgs = cargoProfile === 'debug' ? [] : ['--profile', cargoProfile];
    execFileSync('cargo', ['build', '--quiet', ...profileArgs, '--manifest-path', path.join(riftRoot, 'Cargo.toml'), '--bin', 'rift-cli'], {
      cwd: riftRoot,
      stdio: 'inherit',
    });
  }
  return candidate;
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function inlineCode(value) {
  return escapeHtml(value).replace(/`([^`]+)`/g, '<code>$1</code>');
}

const valueReference = {
  DIRECTION: 'One of `left`, `right`, `up`, or `down`, relative to the current window, selection, display, or macOS Space.',
  EVENT: 'One of `workspace_changed`, `windows_changed`, `window_title_changed`, `focused_window_changed`, `stacks_changed`, `layout_changed`, `selection_changed`, `binding_mode_changed`, `config_changed`, or `*` for every event.',
  INDEX: 'A zero-based display index. Use `rift-cli query displays` to inspect connected displays.',
  MODE: 'A layout mode: `traditional`, `bsp`, `stack`, `master_stack`, `scrolling`, or `floating`.',
  ORIENTATION: 'The resize axis: `horizontal`, `vertical`, or `smart`. Smart chooses the nearest applicable split.',
  SCOPE: 'The restore scope: `workspace` for one workspace, `space` for the current macOS Space, or `displays` for the current Space on every display.',
  SPACE_ID: 'The numeric macOS Space identifier returned by Rift query output. This is distinct from a virtual workspace index.',
  UUID: 'A display UUID. Use `rift-cli query displays` to find the UUIDs of connected displays.',
  WINDOW_ID: 'A Rift window identifier. Commands accept the JSON form, such as `{"pid":123,"idx":456}`, or the debug-text form where noted.',
  WINDOW_SERVER_ID: 'The numeric window ID assigned by the macOS WindowServer.',
  WORKSPACE_ID: 'A zero-based Rift virtual-workspace index. `0` identifies the first workspace.',
};

const valueReferenceGroups = [
  ['Accepted values', 'These placeholders have a fixed set of accepted values.', ['DIRECTION', 'ORIENTATION', 'MODE', 'EVENT', 'SCOPE']],
  ['Identifiers', 'These placeholders identify Rift or macOS objects rather than choosing from a fixed set.', ['WINDOW_ID', 'WINDOW_SERVER_ID', 'WORKSPACE_ID', 'SPACE_ID', 'UUID', 'INDEX']],
];

function valueId(name) {
  return `value-${name.toLowerCase().replaceAll('_', '-')}`;
}

function linkedSyntax(value, command) {
  let cursor = 0;
  const output = [];
  for (const match of value.matchAll(/[A-Z][A-Z0-9_]*/g)) {
    const name = match[0];
    const action = command.parts.at(-1);
    if (name === 'MODE' && action === 'binding-mode') continue;
    if (name === 'WINDOW_ID' && action === 'move-window') continue;
    const target = name === 'WINDOW_ID' && action === 'close' ? 'WINDOW_SERVER_ID' : name;
    if (!valueReference[name]) continue;
    output.push(escapeHtml(value.slice(cursor, match.index)));
    output.push(`<a href="/reference/cli/#${valueId(target)}">${name}</a>`);
    cursor = match.index + name.length;
  }
  output.push(escapeHtml(value.slice(cursor)));
  return output.join('');
}

function readableDescription(value) {
  return value
    .replace(/\s+-\s+/g, ' ')
    .replace(/\s+Examples?:.*$/i, '')
    .replace(/\bMacOS\b/g, 'macOS')
    .trim();
}

function sentence(value) {
  const clean = readableDescription(value);
  return /[.!?]$/.test(clean) ? clean : `${clean}.`;
}

function detailDescription(value = '') {
  const source = value;
  const defaultValue = source.match(/\[default: ([^\]]+)\]/)?.[1];
  const possibleValues = source.match(/\[possible values: ([^\]]+)\]/)?.[1]?.split(',').map((item) => item.trim());
  const description = source.replace(/\s*\[(?:default|possible values): [^\]]+\]/g, '').trim();
  const meta = [
    defaultValue && `<div><dt>Default</dt><dd><code>${escapeHtml(defaultValue)}</code></dd></div>`,
    possibleValues && `<div><dt>Values</dt><dd>${possibleValues.map((item) => `<code>${escapeHtml(item)}</code>`).join(', ')}</dd></div>`,
  ].filter(Boolean).join('');
  return [
    description && `<p>${inlineCode(sentence(description))}</p>`,
    meta && `<dl class="apple-meta">${meta}</dl>`,
  ].filter(Boolean).join('');
}

// Supply context for placeholders that have no help text in the binary.
function parameterHint(command, syntax) {
  const action = command.parts.at(-1);
  const name = syntax.match(/[A-Z][A-Z_]*/)?.[0];
  const values = {
    'set-animate': 'Use `true` to animate window changes or `false` to turn animations off.',
    'set-animation-duration': 'Duration in seconds, such as `0.2`.',
    'set-animation-fps': 'Frame rate limit. Use `0` to follow the display.',
    'set-animation-easing': 'Motion curve, such as `spring` or `linear`.',
    'set-stack-offset': 'Distance between successive windows in points.',
    'set-stack-default-orientation': 'Use `same`, `perpendicular`, `horizontal`, or `vertical`.',
  };
  if (syntax === '--backwards') return 'Step through the choices in reverse order.';
  if (name === 'WINDOW_ID' && action === 'move-window') return 'Numeric window index (`idx`). Omit it to move the focused window.';
  if (name === 'VALUE') return values[action];
  if (name === 'MODE' && action === 'binding-mode') return 'A configured keyboard mode name or `default` to restore the main shortcuts.';
  if (name === 'DELTA') return ({
    'adjust-master-count': 'Number of windows to add to or remove from the main area.',
    'adjust-master-ratio': 'Change in the main area’s share. Use `0.05` to add five percentage points.',
    'scroll-strip': 'Amount to scroll as a fraction of the strip viewport.',
  })[action];
  if (action === 'set-outer-gaps') return `Distance from the ${name.toLowerCase()} edge in points.`;
  if (action === 'set-inner-gaps') return `${name === 'HORIZONTAL' ? 'Horizontal' : 'Vertical'} distance between windows in points.`;
  return ({
    A: 'First window ID from `rift-cli query windows`.',
    B: 'Second window ID from `rift-cli query windows`.',
    AMOUNT: 'Change as a fraction of the current size. Use `0.05` to grow by 5%.',
    NAMES: 'Workspace names in order, separated by spaces. Quote names that contain spaces.',
    WINDOW_ID: 'Use the window ID from `rift-cli query windows`.',
  })[name] ?? valueReference[name];
}

function parameterGroup(command, label, entries) {
  if (!entries.length) return '';
  const rows = entries.map(({ label: syntax, description }) => {
    return `<div><dt><code>${linkedSyntax(syntax, command)}</code></dt><dd>${detailDescription(description || parameterHint(command, syntax))}</dd></div>`;
  }).join('\n');
  return `<p class="apple-label">${label}</p>\n<dl class="apple-parameters">\n${rows}\n</dl>`;
}

function details(command) {
  return [
    parameterGroup(command, 'Arguments', command.arguments_),
    parameterGroup(command, 'Options', command.options),
  ].filter(Boolean).join('\n');
}

// Clarify terse help text without changing the verified command syntax.
const commandSummaries = {
  'service install': 'Install the background service for your account.',
  'service start': 'Start Rift in the background.',
  'service stop': 'Stop Rift and leave the service installed.',
  'service restart': 'Restart Rift after an update or a change to Accessibility access.',
  'service uninstall': 'Remove the stopped service from your account.',
  'execute config set-animate': 'Turn animations on or off.',
  'execute config set-mouse-follows-focus': 'Choose whether the pointer moves to the newly focused window.',
  'execute config set-stack-offset': 'Set the distance between overlapping windows in Stack.',
  'execute config set-workspace-names': 'Name workspaces in the order they appear.',
  'execute config set': 'Change one setting by its path. For example, `rift-cli execute config set settings.animate true` turns on animations.',
  'execute config get': 'Show the current settings as JSON.',
  'execute config save': 'Write the current settings to the active configuration file.',
  'execute config reload': 'Read and validate the file. If validation fails, Rift keeps the previous settings.',
  'execute layout ascend': 'Select the group that contains the current selection.',
  'execute layout descend': 'Select a child of the current group.',
  'execute layout join-window': 'Group the selected window with its neighbor in the chosen direction.',
  'execute layout toggle-focus-float': 'Switch focus between tiled and floating windows.',
  'execute layout toggle-orientation': 'Switch between horizontal and vertical arrangements.',
  'execute layout adjust-master-count': 'Change how many windows share the main area in Master-stack.',
  'execute layout adjust-master-ratio': 'Change how much space the main area occupies in Master-stack.',
  'execute space toggle-activated': 'Turn window management on or off for the current macOS Space.',
  'execute space switch': 'Switch to an adjacent macOS desktop.',
  'execute workspace last': 'Return to the previously active workspace.',
  'execute window toggle-float': 'Float the focused window or return it to the tiled layout.',
  'execute window toggle-fullscreen-within-gaps': 'Fill the available area inside the outer gaps. Run again to restore the window.',
  'execute window resize-by': 'Use a positive fraction to grow the selection or a negative fraction to shrink it.',
  'execute window close': 'Close a window as you would with Command–W.',
  'execute mission-control show-current': 'Open the same Overview as show-all. Press F to fit the selected workspace.',
  'execute mission-control show-all': 'Show all workspaces in Overview.',
  'execute mission-control dismiss': 'Close Overview.',
};

// Each command is a theme reference entry: name, abstract, declaration, then parameters.
function entry(command, headingLevel = 2) {
  const displayName = command.parts.at(-1);
  const description = commandSummaries[command.parts.join(' ')] ?? readableDescription(command.description);
  const body = [
    description ? `<p>${inlineCode(sentence(description))}</p>` : '',
    `<pre class="apple-declaration"><code>${linkedSyntax(command.usage, command)}</code></pre>`,
    details(command),
  ].filter(Boolean).join('\n');
  return `<section class="apple-entry">\n\n${'#'.repeat(headingLevel)} \`${displayName}\`\n\n${body}\n\n</section>`;
}

function topicList(topics) {
  return `<ul class="apple-topics">\n${topics.map(({ label, href, description, code }) => {
    const title = code ? `<code>${escapeHtml(label)}</code>` : escapeHtml(label);
    return `<li><a href="${href}">${title}</a>${description ? `<p>${inlineCode(description)}</p>` : ''}</li>`;
  }).join('\n')}\n</ul>`;
}

const { commands, sourceLabel } = process.env.RIFT_CLI && !verifyAgainstBinary
  ? await collectFromBinary(path.resolve(process.env.RIFT_CLI))
  : collectFromRustSource(cliSourcePath);

if (verifyAgainstBinary) {
  const binaryPath = resolveBinaryForVerify();
  const { commands: binaryCommands } = await collectFromBinary(binaryPath);
  const byKey = (list) => new Map(list.map((cmd) => [cmd.parts.join(' '), cmd]));
  const parsedMap = byKey(commands);
  const binaryMap = byKey(binaryCommands);
  const diffs = [];
  for (const [key, expected] of binaryMap) {
    const actual = parsedMap.get(key);
    if (!actual) {
      diffs.push(`Missing command in source parser: '${key}'`);
      continue;
    }
    const compare = (field, a, b) => {
      if (JSON.stringify(a) !== JSON.stringify(b)) {
        diffs.push(`Mismatch on '${key || '<root>'}' (${field}):\n  source: ${JSON.stringify(a)}\n  binary: ${JSON.stringify(b)}`);
      }
    };
    compare('usage', actual.usage, expected.usage);
    compare('description', actual.description, expected.description);
    compare('arguments_', actual.arguments_, expected.arguments_);
    compare('options', actual.options, expected.options);
    compare('children', actual.children, expected.children);
  }
  for (const key of parsedMap.keys()) {
    if (!binaryMap.has(key)) diffs.push(`Extra command in source parser: '${key}'`);
  }
  if (diffs.length) {
    throw new Error(`CLI source parser diverged from ${binaryPath}:\n${diffs.join('\n')}`);
  }
  console.log(`Verified ${commands.length} parsed commands match ${binaryPath} exactly.`);
}

const valueReferenceMarkup = valueReferenceGroups.map(([title, description, names]) => `## ${title}

${description}

<dl class="apple-parameters">
${names.map((name) => `<div id="${valueId(name)}"><dt><code>&lt;${name}&gt;</code></dt><dd>${inlineCode(valueReference[name])}</dd></div>`).join('\n')}
</dl>`).join('\n\n');

let version = process.env.RIFT_REF || 'the checked-out Rift source';
try {
  version = process.env.RIFT_REF || execFileSync('git', ['-C', riftRoot, 'describe', '--tags', '--always', '--dirty'], { encoding: 'utf8' }).trim();
} catch {}

function page(title, description, intro, content, maxHeadingLevel = 2) {
  return `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: ${maxHeadingLevel}
---

<!-- GENERATED FILE. Do not edit directly. -->

${intro}

Generated from \`rift-cli\` at \`${version}\`.

${content}
`;
}

function seeAlso(related) {
  return related.length ? `\n\n## See also\n\n${topicList(related.map(([label, href]) => ({ label, href })))}` : '';
}

function commandPage(title, description, intro, pageCommands, related = []) {
  return page(title, description, intro, `${pageCommands.map((command) => entry(command)).join('\n\n')}${seeAlso(related)}`);
}

const cliRoot = path.join(docsRoot, 'src/content/docs/reference/cli');
const executeRoot = path.join(cliRoot, 'execute');
const queryRoot = path.join(cliRoot, 'query');
const subscribeRoot = path.join(cliRoot, 'subscribe');
const serviceRoot = path.join(cliRoot, 'service');
for (const directory of [executeRoot, queryRoot, subscribeRoot, serviceRoot]) fs.mkdirSync(directory, { recursive: true });
const oldSinglePage = path.join(docsRoot, 'src/content/docs/reference/cli.md');
if (fs.existsSync(oldSinglePage)) fs.rmSync(oldSinglePage);

const overview = page('CLI reference', 'Inspect and control Rift from Terminal or a script.', 'With Rift running, open Terminal and enter `rift-cli query displays`. If you see a list of displays, you can run the examples below. If the command fails, [check the service](/guides/troubleshooting/).', `:::tip[Explore from Terminal]
Add \`--help\` at any level to see what comes next. For example, \`rift-cli execute window --help\` lists every window action.
:::

## Choose an area

${topicList([
  { label: 'Queries', href: '/reference/cli/query/', description: 'Inspect workspaces, windows, displays, layouts, and metrics' },
  { label: 'Execute', href: '/reference/cli/execute/', description: 'Control windows, workspaces, layouts, configuration, displays, and macOS Spaces' },
  { label: 'Subscriptions', href: '/reference/cli/subscribe/', description: 'Stream events or run a command when Rift changes' },
  { label: 'Service', href: '/reference/cli/service/', description: 'Find the corresponding `rift service` commands' },
])}

## Quick examples

\`\`\`sh
# See the windows Rift is managing
rift-cli query windows

# Focus the window to the left
rift-cli execute window focus left

# Move to the next virtual workspace
rift-cli execute workspace next

# Reload the configuration file
rift-cli execute config reload
\`\`\`

Queries print JSON. Set \`RIFT_CLI_PRETTY=1\` for readable output. Commands under \`execute\` act on the running Rift instance. Virtual workspace indexes are zero-based, so \`0\` means the first workspace.

## Reading command values

Command synopses use angle brackets for required values and square brackets for optional values:

<dl class="apple-meta"><div><dt>Required</dt><dd><code>&lt;VALUE&gt;</code></dd></div><div><dt>Optional</dt><dd><code>[VALUE]</code></dd></div><div><dt>Linked to its definition</dt><dd><a href="#value-direction"><code>&lt;DIRECTION&gt;</code></a></dd></div></dl>

Placeholders shown as links, such as <a href="#value-direction"><code>&lt;DIRECTION&gt;</code></a>, lead to their accepted values or identifier format.

${valueReferenceMarkup}${seeAlso([
  ['Window management', '/guides/window-management/'],
  ['Virtual workspaces', '/guides/workspaces/'],
  ['Keybindings', '/guides/window-management/#customize-keyboard-shortcuts'],
  ['Configuration reference', '/reference/configuration/'],
])}
`);
fs.writeFileSync(path.join(cliRoot, 'index.md'), overview);

const direct = (area) => commands.filter((command) => command.parts[0] === area && command.parts.length === 2);
function generateArea(area, directory, title, description, intro, related = []) {
  const areaCommands = direct(area);
  fs.writeFileSync(path.join(directory, 'index.md'), commandPage(title, description, intro, areaCommands, related));
  for (const file of fs.readdirSync(directory)) {
    if (file.endsWith('.md') && file !== 'index.md') fs.rmSync(path.join(directory, file));
  }
}

generateArea(
  'query', queryRoot, 'Query commands', 'Inspect Rift state as JSON.',
  'Run `RIFT_CLI_PRETTY=1 rift-cli query windows` to list windows in readable JSON. Use the IDs in the result to inspect a specific window.',
  [['Focus a particular window', '/ecosystem/integrations/#focus-a-particular-window'], ['Execute commands', '/reference/cli/execute/'], ['Subscriptions', '/reference/cli/subscribe/']],
);
generateArea(
  'subscribe', subscribeRoot, 'Subscriptions', 'Stream Rift events or run commands when state changes.',
  'Run `rift-cli subscribe mach workspace_changed`, then switch workspaces to see an event. Press Control–C to stop. Use `subscribe cli` to run a command for each event.',
  [['Queries', '/reference/cli/query/'], ['Integrations', '/ecosystem/integrations/']],
);
// Legacy rift-cli service commands only print a migration message.
const serviceActions = direct('service').map((command) => ({
  ...command,
  usage: command.usage.replace(/^rift-cli /, 'rift '),
}));
fs.writeFileSync(path.join(serviceRoot, 'index.md'), commandPage(
  'Service commands', 'Start and stop Rift for your macOS account.',
  'Run these commands with `rift`. The old `rift-cli service` commands only print a reminder. The first start installs the service automatically. Use `rift service install` to install it without starting it. Stop the service before you uninstall it.',
  serviceActions,
  [['Installation', '/installation/'], ['Troubleshooting', '/guides/troubleshooting/']],
));

const groupGuides = {
  workspace: 'Switch workspaces, move a window, or try a layout. Run `rift-cli query workspaces` first. Index `0` selects the first workspace.',
  display: 'Move focus, a window, or a workspace to another display. Run `rift-cli query displays` to find its index or UUID, or choose a direction such as `--direction right`.',
  layout: 'Arrange the selected window or group. In Traditional and BSP, use `rift-cli execute layout balance` to even out the splits.',
  window: 'Focus, resize, or close a window. To move focus to the window on the left, run `rift-cli execute window focus left`.',
  space: 'Control macOS desktops. Run `rift-cli execute space toggle-activated` to turn tiling on or off for the current Space. For Rift workspaces, use [workspace commands](/reference/cli/execute/workspace/).',
  'mission-control': 'Open or dismiss Rift’s Overview. Enable it in **Rift Settings > Overview**, then restart Rift. See [Find a window in Overview](/guides/overview/) for navigation shortcuts.',
  config: 'Inspect or change the running configuration. Use `rift-cli execute config save` to write changes to the active file or `rift-cli execute config reload` to read that file again. See [Configuration](/configuration/) for examples.',
};

const executeGroups = direct('execute').filter((command) => command.children.length);
const executeOther = direct('execute').filter((command) => !command.children.length);
const executeTopics = [
  ...executeGroups.map((command) => ({
    label: command.parts.at(-1),
    href: `/reference/cli/execute/${command.parts.at(-1)}/`,
    description: groupGuides[command.parts.at(-1)]?.split('. ')[0] ?? readableDescription(command.description),
    code: true,
  })),
  { label: 'Other actions', href: '/reference/cli/execute/other/', description: 'Save or restore layouts, inspect debug state, and exit Rift' },
];
fs.writeFileSync(path.join(executeRoot, 'index.md'), page(
  'Execute commands',
  'Control the running Rift instance.',
  'Commands under `execute` change windows, workspaces, layouts, and runtime state.',
  `## Choose a command group

${topicList(executeTopics)}${seeAlso([['Queries', '/reference/cli/query/'], ['CLI overview', '/reference/cli/']])}
`,
));

for (const group of executeGroups) {
  const name = group.parts.at(-1);
  const children = commands.filter((command) => command.parts.length === 3 && command.parts[0] === 'execute' && command.parts[1] === name);
  const title = ({ workspace: 'Workspace commands', config: 'Configuration commands', display: 'Display commands', space: 'macOS Space commands', layout: 'Layout commands', window: 'Window commands', 'mission-control': 'Mission Control commands' })[name] || `${name} commands`;
  fs.writeFileSync(path.join(executeRoot, `${name}.md`), commandPage(
    title,
    groupGuides[name]?.split('. ')[0] ?? readableDescription(group.description),
    groupGuides[name] ?? sentence(group.description),
    children,
    [['Execute overview', '/reference/cli/execute/'], ['CLI overview', '/reference/cli/']],
  ));
}
fs.writeFileSync(path.join(executeRoot, 'other.md'), commandPage(
  'Other actions',
  'Save layouts, inspect Rift, or exit.',
  'Switch keyboard modes, save or restore an arrangement, and inspect Rift. To leave a custom keyboard mode, run `rift-cli execute binding-mode default`.',
  executeOther,
  [['Save and restore a layout', '/guides/saved-layouts/'], ['Execute overview', '/reference/cli/execute/'], ['Configuration commands', '/reference/cli/execute/config/']],
));

const pageCount = 6 + executeGroups.length;
console.log(`Generated ${pageCount} CLI reference pages with ${commands.length - 1} commands from ${sourceLabel} (${version}).`);
