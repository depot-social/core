const fs = require('node:fs');
const { parseEnv } = require('node:util');

const variable = 'NUXT_STRAPI_READ_TOKEN';
const name = 'nuxt-resource-read';
const permissions = [
  'api::resource.resource.find',
  'plugin::users-permissions.user.find',
];

function isUsable(token) {
  return (
    token?.kind === 'content-api' &&
    token.type === 'custom' &&
    (!token.expiresAt || new Date(token.expiresAt).getTime() > Date.now()) &&
    token.permissions.length === permissions.length &&
    permissions.every((permission) => token.permissions.includes(permission))
  );
}

function withToken(source, key) {
  const assignment =
    /^([ \t]*(?:export[ \t]+)?NUXT_STRAPI_READ_TOKEN[ \t]*=[ \t]*)(?:"[^"\r\n]*"|'[^'\r\n]*'|[^#\s'"]*)([ \t]*(?:#[^\r\n]*)?)(?=\r?$)/gm;
  const declarations =
    source.match(/^[ \t]*(?:export[ \t]+)?NUXT_STRAPI_READ_TOKEN[ \t]*=/gm) ||
    [];
  if (declarations.length) {
    if (declarations.length !== 1 || !assignment.test(source)) {
      throw new Error(`Use a single one-line ${variable} assignment in .env.`);
    }
    return source.replace(
      assignment,
      (_, prefix, comment) =>
        prefix + key + (comment.startsWith('#') ? ' ' : '') + comment
    );
  }
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  return (
    source +
    (source && !source.endsWith('\n') ? newline : '') +
    variable +
    '=' +
    key +
    newline
  );
}

async function setupReadToken(app, envFile, recreate) {
  const source = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
  const fileKey = parseEnv(source)[variable];
  const runtimeKey = process.env[variable];
  if (fileKey && runtimeKey && fileKey !== runtimeKey) {
    throw new Error(
      `The environment and root .env disagree on ${variable}. Align them before running setup.`
    );
  }

  const service = app.service('admin::api-token-content-api');
  const current = runtimeKey || fileKey;
  const stored =
    current && (await service.getByAccessKey(service.hash(current)));
  const usable = isUsable(stored);
  if (usable && fileKey) {
    console.log('Kept the existing Nuxt read token.');
    return;
  }

  const managed = await service.getByName(name);
  if (!usable && (current || managed) && !recreate) {
    throw new Error(
      'Nuxt read token and database do not match or the token has expired or has different permissions. Restore the matching key, or rerun setup with --recreate-read-token.'
    );
  }

  // Stage the private file beside .env. A failed write rolls back the database change.
  const pending = envFile + '.setup.tmp';
  const fd = fs.openSync(pending, 'wx', 0o600);
  let installed = false;
  try {
    const latest = fs.existsSync(envFile)
      ? fs.readFileSync(envFile, 'utf8')
      : '';
    if (latest !== source)
      throw new Error('The root .env changed during setup. Run setup again.');
    await app.db.transaction(async () => {
      let key = current;
      if (!usable) {
        if (managed) await service.revoke(managed.id);
        const token = await service.create({
          name,
          type: 'custom',
          permissions,
          lifespan: null,
        });
        key = token.accessKey;
      }
      fs.writeFileSync(fd, withToken(source, key));
    });
    fs.renameSync(pending, envFile);
    installed = true;
    console.log('Saved the Nuxt read token in the root .env.');
  } finally {
    fs.closeSync(fd);
    if (!installed) fs.unlinkSync(pending);
  }
}

module.exports = { setupReadToken };
