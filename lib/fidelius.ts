// Fidelius (ECDH + AES-GCM) - single place for encrypt/decrypt + key handling.
// TODO today: wire real curve/keys from NHA Fidelius guide; stub keeps M2/M3 shippable.
import crypto from 'crypto';
export function newKeyPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const pub = publicKey.export({ type: 'spki', format: 'pem' }).toString();
  const priv = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
  return { publicKey: pub, privateKey: priv, nonce: crypto.randomBytes(12).toString('base64') };
}
export function encryptBundle(bundle: unknown, _keyMaterial: any) {
  // Replace with Fidelius ECDH->AES-GCM per NHA spec before sandbox exit
  return Buffer.from(JSON.stringify(bundle)).toString('base64');
}
export function decryptBundle(payload: string, _privateKey: string) {
  return JSON.parse(Buffer.from(payload, 'base64').toString());
}
