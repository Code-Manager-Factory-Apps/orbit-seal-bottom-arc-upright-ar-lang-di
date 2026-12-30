import { mkdir, readFile, writeFile } from 'node:fs/promises';

// Keep the project root and direct routes usable on a plain static server.
const output = await readFile('dist/index.html', 'utf8');
const entry = output.replaceAll('./assets/', '/dist/assets/');
await writeFile('index.html', entry);
for (const route of ['en', 'ar', 'mix', 'lab']) {
  await mkdir(route, { recursive: true });
  await writeFile(route + '/index.html', entry);
}
