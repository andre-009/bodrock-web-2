import { copyFile, mkdir } from 'node:fs/promises';

const output = new URL('../demo-dist/', import.meta.url);
await mkdir(output, { recursive: true });
await copyFile(new URL('../docs/index.html', import.meta.url), new URL('index.html', output));
