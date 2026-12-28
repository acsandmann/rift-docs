import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { parse, stringify } from 'smol-toml';

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const riftRoot = path.resolve(process.env.RIFT_ROOT || path.join(docsRoot, '..'));
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'rift-docs-config-'));
try {
  const output = execFileSync('cargo', ['build', '--lib', '--message-format=json'], {
    cwd: riftRoot, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'],
  });
  const artifacts = output.trim().split('\n').filter(Boolean).map((line) => JSON.parse(line));
  const libraries = artifacts.findLast((item) => item.reason === 'compiler-artifact' && item.target.name === 'rift_wm')
    ?.filenames.filter((file) => /\.(rlib|rmeta)$/.test(file));
  if (!libraries?.some((file) => file.endsWith('.rlib'))) throw new Error('Cargo did not produce the Rift library');
  // Cargo can put each crate in a separate directory and split metadata from the rlib.
  const directories = new Set(artifacts.flatMap((item) =>
    (item.filenames ?? []).map((file) => path.dirname(file))));
  const binary = path.join(temporary, 'validate');
  execFileSync('rustc', [
    '--edition=2024', path.join(docsRoot, 'scripts/check-config-rust.rs'),
    ...libraries.flatMap((file) => ['--extern', `rift_wm=${file}`]),
    ...Array.from(directories).flatMap((dir) => ['-L', `dependency=${dir}`]),
    '-L', 'framework=/System/Library/PrivateFrameworks', '-o', binary,
  ], { stdio: 'inherit' });
  const files = fs.readdirSync(path.join(docsRoot, 'src/content/docs'), { recursive: true })
    .filter((file) => /\.mdx?$/.test(file));
  let count = 0;
  for (const file of files) {
    const source = fs.readFileSync(path.join(docsRoot, 'src/content/docs', file), 'utf8');
    let index = 0;
    for (const match of source.matchAll(/```toml\n([\s\S]*?)```/g)) {
      index++;
      const config = parse(match[1]);
      // Fragments inherit the required root tables; all supplied fields and
      // command payloads still go through Rift's real parser and validation.
      config.settings ??= {};
      config.keys ??= {};
      const fixture = path.join(temporary, `${count++}.toml`);
      fs.writeFileSync(fixture, stringify(config));
      try { execFileSync(binary, [fixture], { stdio: ['ignore', 'pipe', 'pipe'] }); }
      catch (error) { throw new Error(`${file}, TOML example ${index}:\n${error.stderr}`, { cause: error }); }
    }
  }
  // The keybinding reference lists commands as HTML rather than TOML blocks.
  const reference = fs.readFileSync(path.join(docsRoot, 'src/content/docs/reference/configuration/keybindings.md'), 'utf8');
  const commands = [...reference.matchAll(/<pre class="apple-declaration"><code>([\s\S]*?)<\/code>/g)].flatMap((match) =>
    match[1].replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').split('\n'));
  if (!commands.length) throw new Error('The keybinding reference lists no commands');
  const rejected = [];
  for (const command of new Set(commands)) {
    const fixture = path.join(temporary, 'command.toml');
    fs.writeFileSync(fixture, `[settings]\n[keys]\n"Alt + Z" = ${command}\n`);
    try { execFileSync(binary, [fixture], { stdio: ['ignore', 'pipe', 'pipe'] }); }
    catch (error) { rejected.push(`${command}\n${error.stderr}`); }
  }
  if (rejected.length) throw new Error(`Rift rejects these commands from the keybinding reference:\n${rejected.join('\n')}`);
  console.log(`Validated ${new Set(commands).size} command values from the keybinding reference.`);
  console.log(`Validated ${count} TOML examples with Rift's Rust parser and Config::validate().`);
} finally {
  fs.rmSync(temporary, { recursive: true, force: true });
}
