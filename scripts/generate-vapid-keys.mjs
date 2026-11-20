// Menghasilkan pasangan kunci VAPID (P-256) untuk Web Push.
// Output dapat disalin ke secret Worker:
//   wrangler secret put VAPID_PUBLIC_KEY  -c wrangler.jsonc
//   wrangler secret put VAPID_PRIVATE_KEY -c wrangler.jsonc
//   wrangler secret put VAPID_SUBJECT     -c wrangler.jsonc   (mis. mailto:admin@poskubogor.com)
//
// Jalankan: node scripts/generate-vapid-keys.mjs
import { webcrypto } from 'node:crypto';

const { subtle } = webcrypto;

const keyPair = await subtle.generateKey(
  { name: 'ECDSA', namedCurve: 'P-256' },
  true,
  ['sign', 'verify']
);

const publicJwk = await subtle.exportKey('jwk', keyPair.publicKey);
const privateJwk = await subtle.exportKey('jwk', keyPair.privateKey);

function b64urlToBuffer(value) {
  return Buffer.from(value, 'base64url');
}

// Public key Web Push = uncompressed point 0x04 || X (32) || Y (32).
const publicKey = Buffer.concat([
  Buffer.from([0x04]),
  b64urlToBuffer(publicJwk.x),
  b64urlToBuffer(publicJwk.y),
]).toString('base64url');

console.log('');
console.log('VAPID_PUBLIC_KEY=' + publicKey);
console.log('VAPID_PRIVATE_KEY=' + privateJwk.d);
console.log('');
console.log('Simpan PRIVATE key sebagai secret Worker. Jangan commit nilainya.');
