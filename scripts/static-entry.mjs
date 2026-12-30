import { mkdir, readFile, writeFile } from 'node:fs/promises';

// Support both the workspace static server and a standalone dist deployment.
const output = await readFile('dist/index.html', 'utf8');
await writeFile('index.html', output.replaceAll('./assets/', '/dist/assets/'));
for (const route of ['en', 'ar', 'mix', 'lab']) {
  const page = route === 'ar'
    ? output.replace('<html lang="en" dir="ltr">', '<html lang="ar" dir="rtl">')
    : output;
  for (const root of ['', 'dist/']) {
    const folder = root + route;
    await mkdir(folder, { recursive: true });
    await writeFile(folder + '/index.html', page.replaceAll('./assets/', root ? '../assets/' : '/dist/assets/'));
  }
}
