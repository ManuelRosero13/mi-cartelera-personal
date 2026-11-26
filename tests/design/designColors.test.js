import { readFileSync, readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const projectRoot = process.cwd();
const sourceRoots = [
  resolve(projectRoot, 'App.tsx'),
  resolve(projectRoot, 'src/screens'),
  resolve(projectRoot, 'src/components'),
];
const hexColor = /#[\da-f]{3}(?:[\da-f]{3})?(?:[\da-f]{2})?\b/gi;

function sourceFiles(path) {
  const entries = readdirSync(path, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const entryPath = resolve(path, entry.name);
    if (entry.isDirectory()) return sourceFiles(entryPath);
    return /\.(?:ts|tsx)$/.test(entry.name) ? [entryPath] : [];
  });
}

function fixedColorFindings() {
  return sourceRoots
    .flatMap((root) => {
      const files = root.endsWith('.tsx') ? [root] : sourceFiles(root);
      return files.flatMap((file) => {
        const contents = readFileSync(file, 'utf8');
        return [...contents.matchAll(hexColor)].map((match) => {
          const line = contents.slice(0, match.index).split('\n').length;
          return `${relative(projectRoot, file).replaceAll('\\', '/')}:${line} ${match[0]}`;
        });
      });
    })
    .sort();
}

describe('sensor de colores del sistema de diseño', () => {
  it('mantiene los colores en src/tema y no en pantallas o componentes', () => {
    const findings = fixedColorFindings();

    expect(
      findings,
      findings.length
        ? `Migra estos colores fijos a tokens de src/tema/:\n${findings.join('\n')}`
        : undefined,
    ).toEqual([]);
  });
});
