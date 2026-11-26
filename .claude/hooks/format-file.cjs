const fs = require('node:fs/promises');
const path = require('node:path');

const root = process.cwd();
const allowed = /\.(?:[cm]?[jt]sx?|json|md|html|css|ya?ml)$/i;
let input = '';

process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  input += chunk;
});
process.stdin.on('end', async () => {
  try {
    const event = JSON.parse(input);
    const filePath = event.tool_input?.file_path;
    if (typeof filePath !== 'string' || !allowed.test(filePath)) return;

    const absolutePath = path.resolve(root, filePath);
    const relativePath = path.relative(root, absolutePath);
    if (
      relativePath === '..' ||
      relativePath.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relativePath)
    )
      return;

    const prettier = await import('prettier');
    const info = await prettier.getFileInfo(absolutePath, {
      ignorePath: path.join(root, '.prettierignore'),
    });
    if (info.ignored || !info.inferredParser) return;

    const source = await fs.readFile(absolutePath, 'utf8');
    const config = (await prettier.resolveConfig(absolutePath)) ?? {};
    const formatted = await prettier.format(source, { ...config, filepath: absolutePath });
    if (formatted !== source) await fs.writeFile(absolutePath, formatted, 'utf8');
  } catch (error) {
    console.error('No se pudo aplicar Prettier al archivo editado:', error);
    process.exitCode = 1;
  }
});
