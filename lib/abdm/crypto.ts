// ABHA V3 RSA encryption: GET /v3/profile/public/certificate -> RSA/ECB/OAEPWithSHA-1AndMGF1Padding
import axios from 'axios';
import crypto from 'crypto';
import { abhaBase, getSessionToken, abhaHeaders } from './gateway';

let cachedKey = '';
let cachedAt = 0;

export async function getAbhaPublicKey(): Promise<string> {
  if (cachedKey && Date.now() - cachedAt < 10 * 60 * 1000) return cachedKey;
  const t = await getSessionToken();
  const { data } = await axios.get(`${abhaBase()}/v3/profile/public/certificate`, { headers: abhaHeaders(t) });
  cachedKey = (data as any).publicKey;
  // NHA returns raw base64 DER — wrap to PEM if needed
  if (cachedKey && !cachedKey.includes('BEGIN')) {
    cachedKey = `-----BEGIN PUBLIC KEY-----\n${cachedKey}\n-----END PUBLIC KEY-----`;
  }
  cachedAt = Date.now();
  return cachedKey;
}

export async function encryptAbha(plain: string): Promise<string> {
  if (!plain) return plain;
  const pub = await getAbhaPublicKey();
  const buf = crypto.publicEncrypt(
    { key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha1' },
    Buffer.from(plain, 'utf8')
  );
  return buf.toString('base64');
}
