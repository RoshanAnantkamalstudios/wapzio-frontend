// Dev launcher for `next dev --experimental-https`.
//
// The backend (wapzio-backend/server.js) serves HTTPS on :5500 using the mkcert
// certificate in ./certificates. Server-side fetches from Next's route handlers go
// through Node's undici, which validates TLS against Node's bundled CA list — and the
// mkcert development CA is not in it. Without this, every server-side call to the
// backend fails with UNABLE_TO_VERIFY_LEAF_SIGNATURE.
//
// NODE_EXTRA_CA_CERTS must be set before the process starts, so we set it here and
// spawn Next as a child rather than trying to assign it from inside the app.

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const require = createRequire(import.meta.url);

// mkcert stores its root CA in CAROOT; these are its defaults per platform.
function findRootCA() {
  const candidates = [
    process.env.CAROOT && path.join(process.env.CAROOT, 'rootCA.pem'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'mkcert', 'rootCA.pem'),
    path.join(os.homedir(), 'Library', 'Application Support', 'mkcert', 'rootCA.pem'),
    path.join(os.homedir(), '.local', 'share', 'mkcert', 'rootCA.pem'),
  ].filter(Boolean);

  return candidates.find((p) => fs.existsSync(p));
}

const env = { ...process.env };
const rootCA = findRootCA();

if (rootCA) {
  // Preserve any CA bundle the user already configured.
  env.NODE_EXTRA_CA_CERTS = env.NODE_EXTRA_CA_CERTS
    ? `${env.NODE_EXTRA_CA_CERTS}${path.delimiter}${rootCA}`
    : rootCA;
  console.log(`[dev] Trusting mkcert CA: ${rootCA}`);
} else {
  console.warn(
    '[dev] mkcert rootCA.pem not found. Server-side fetches to the HTTPS backend will\n' +
      '[dev] fail TLS verification. Run `mkcert -install`, or set CAROOT to its location.'
  );
}

const nextBin = require.resolve('next/dist/bin/next');
const child = spawn(process.execPath, [nextBin, 'dev', '--experimental-https', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env,
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
