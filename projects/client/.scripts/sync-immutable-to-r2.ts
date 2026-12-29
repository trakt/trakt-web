/**
 * Uploads every file under `.svelte-kit/cloudflare/_app/immutable/` to the
 * `trakt-web-immutable` R2 bucket and writes a release manifest tagging
 * the set of keys this deploy depends on.
 *
 * - Object uploads are additive and skip existing keys (chunks are
 *   content-hashed; same key implies identical bytes).
 * - Each deploy emits one manifest at `releases/<ISO-ts>_<sha>.json`
 *   containing the list of immutable keys that deploy references. This is
 *   what `prune-immutable-r2.ts` walks to decide what to keep.
 *
 * Required env vars:
 *   CLOUDFLARE_ACCOUNT_ID
 *   R2_ACCESS_KEY_ID
 *   R2_SECRET_ACCESS_KEY
 *   RELEASE_SHA            (short SHA / tag for the deploy)
 *
 * Optional:
 *   R2_IMMUTABLE_BUCKET    (defaults to `trakt-web-immutable`)
 *   IMMUTABLE_SOURCE_DIR   (defaults to `.svelte-kit/cloudflare`)
 */

import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { contentTypeFor } from '../src/lib/features/asset-fallback/contentTypeFor.ts';
import {
  IMMUTABLE_PREFIX,
  manifestKeyFor,
  type ReleaseManifest,
} from './_internal/manifest.ts';
import { r2FromEnv } from './_internal/r2.ts';

const SOURCE_DIR = process.env.IMMUTABLE_SOURCE_DIR ?? '.svelte-kit/cloudflare';
const CONCURRENCY = 64;

async function uploadOne(
  r2: ReturnType<typeof r2FromEnv>,
  fullPath: string,
  rootDir: string,
): Promise<{ key: string; status: 'uploaded' | 'skipped' }> {
  const key = relative(rootDir, fullPath).replaceAll('\\', '/');

  if (await r2.head(key)) return { key, status: 'skipped' };

  const body = await readFile(fullPath);
  await r2.put(key, body, {
    'content-type': contentTypeFor(key),
    'cache-control': 'public, immutable, max-age=31536000',
  });
  return { key, status: 'uploaded' };
}

async function main(): Promise<void> {
  const releaseSha = process.env.RELEASE_SHA;
  if (!releaseSha) {
    console.error('Missing RELEASE_SHA');
    process.exit(1);
  }

  const r2 = r2FromEnv();
  const immutableDir = `${SOURCE_DIR}/${IMMUTABLE_PREFIX}`;
  try {
    await stat(immutableDir);
  } catch {
    console.error(`No immutable assets directory at ${immutableDir}`);
    process.exit(1);
  }

  const entries = await readdir(immutableDir, {
    recursive: true,
    withFileTypes: true,
  });
  const queue = entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;
  const manifestKeys: string[] = [];

  async function worker() {
    while (queue.length) {
      const path = queue.pop();
      if (!path) return;
      try {
        const { key, status } = await uploadOne(r2, path, SOURCE_DIR);
        manifestKeys.push(key);
        if (status === 'uploaded') uploaded++;
        else skipped++;
      } catch (err) {
        failed++;
        console.error(`✗ ${path}: ${(err as Error).message}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  console.log(
    `R2 immutable sync: ${uploaded} uploaded, ${skipped} skipped, ${failed} failed.`,
  );

  if (failed > 0) {
    console.error('Skipping manifest write because of upload failures.');
    process.exit(1);
  }

  const manifest: ReleaseManifest = {
    sha: releaseSha,
    uploadedAt: new Date().toISOString(),
    keys: manifestKeys.sort(),
  };
  const manifestKey = manifestKeyFor(releaseSha);
  await r2.put(
    manifestKey,
    new TextEncoder().encode(JSON.stringify(manifest, null, 2)),
    { 'content-type': 'application/json' },
  );
  console.log(
    `R2 manifest written: ${manifestKey} (${manifest.keys.length} keys).`,
  );
}

await main();
