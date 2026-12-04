import {
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setupReadToken } from './setup-read-token.cjs';

const scopes = [
  'api::resource.resource.find',
  'plugin::users-permissions.user.find',
];
const valid = { kind: 'content-api', type: 'custom', permissions: scopes };
let directory: string;
let file: string;

beforeEach(() => {
  vi.stubEnv('NUXT_STRAPI_READ_TOKEN', '');
  directory = mkdtempSync(join(tmpdir(), 'setup-token-'));
  file = join(directory, '.env');
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(directory, { recursive: true, force: true });
});

function fixture() {
  const tokens = {
    hash: (key: string) => 'hash-' + key,
    getByAccessKey: vi.fn(),
    getByName: vi.fn(),
    create: vi.fn().mockResolvedValue({ accessKey: 'generated' }),
    revoke: vi.fn(),
  };
  const app = {
    service: () => tokens,
    db: { transaction: (run: () => Promise<void>) => run() },
  };
  return { tokens, app };
}

test('creates a scoped token and preserves surrounding env settings and comments', async () => {
  const { tokens, app } = fixture();
  writeFileSync(file, 'PORT=3000\r\nNUXT_STRAPI_READ_TOKEN= # private\r\n');
  await setupReadToken(app, file, false);
  expect(tokens.create).toHaveBeenCalledWith({
    name: 'nuxt-resource-read',
    type: 'custom',
    lifespan: null,
    permissions: scopes,
  });
  expect(readFileSync(file, 'utf8')).toMatch(
    /^PORT=3000\r\nNUXT_STRAPI_READ_TOKEN= *generated # private\r\n$/
  );
  expect(statSync(file).mode & 0o777).toBe(0o600);
});

test('keeps a valid manually provisioned key even in recovery mode', async () => {
  const { tokens, app } = fixture();
  tokens.getByAccessKey.mockResolvedValue(valid);
  writeFileSync(file, 'export NUXT_STRAPI_READ_TOKEN="existing"\n');
  await setupReadToken(app, file, true);
  expect(tokens.getByAccessKey).toHaveBeenCalledWith('hash-existing');
  expect(tokens.create).not.toHaveBeenCalled();
  expect(tokens.revoke).not.toHaveBeenCalled();
  expect(readFileSync(file, 'utf8')).toBe(
    'export NUXT_STRAPI_READ_TOKEN="existing"\n'
  );
});

test.each([
  null,
  { ...valid, expiresAt: '2000-01-01' },
  { ...valid, permissions: [...scopes, 'other'] },
])(
  'requires explicit recovery for a missing, expired or incorrectly scoped token',
  async (stored) => {
    const { tokens, app } = fixture();
    tokens.getByAccessKey.mockResolvedValue(stored);
    tokens.getByName.mockResolvedValue({ id: 12 });
    writeFileSync(file, 'NUXT_STRAPI_READ_TOKEN=old\n');
    await expect(setupReadToken(app, file, false)).rejects.toThrow(
      '--recreate-read-token'
    );
    expect(tokens.revoke).not.toHaveBeenCalled();
    expect(tokens.create).not.toHaveBeenCalled();
    expect(readFileSync(file, 'utf8')).toContain('=old');
    await setupReadToken(app, file, true);
    expect(tokens.revoke).toHaveBeenCalledWith(12);
    expect(readFileSync(file, 'utf8')).toContain('=generated');
  }
);
