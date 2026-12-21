import { NextResponse } from 'next/server';
import { hip, hiu } from '@/lib/abdm/m2m3';
import { prisma } from '@/lib/db';
import { convertHIS, convertLIMS, convertRIS, convertPharmacy } from '@/lib/fhir/converters';
import { encryptBundle, newKeyPair } from '@/lib/fidelius';
// HIP link-carecontext (one per call) + HIU consent-init + data-request passthroughs
export async function POST(req: Request, { params }: { params: { action: string } }) {
  const body = await req.json().catch(() => ({}));
  try {
    const a = params.action;
    if (a === 'link') return NextResponse.json((await hip.linkCareContext(body)).data);
    if (a === 'generate-token') return NextResponse.json((await hip.generateToken(body)).data);
    if (a === 'on-discover') return NextResponse.json((await hip.onDiscover(body)).data);
    if (a === 'on-init') return NextResponse.json((await hip.onInit(body)).data);
    if (a === 'on-confirm') return NextResponse.json((await hip.onConfirm(body)).data);
    if (a === 'consent-init') {
      if (!body.facilityId || !body.abhaAddress)
        return NextResponse.json({ error: 'facilityId + abhaAddress required' }, { status: 400 });
      const r = await hiu.consentInit(body.payload ?? body);
      await prisma.consent.create({
        data: {
          facilityId: body.facilityId, consentId: body.consentId ?? crypto.randomUUID(),
          abhaAddress: body.abhaAddress, status: 'REQUESTED',
          dateFrom: body.dateFrom ? new Date(body.dateFrom) : null,
          dateTo: body.dateTo ? new Date(body.dateTo) : null,
          purpose: body.purpose ?? {}, artefact: (r as any).data ?? {},
        },
      });
      return NextResponse.json((r as any).data);
    }
    if (a === 'consent-status') return NextResponse.json((await hiu.consentStatus(body)).data);
    if (a === 'consent-fetch') return NextResponse.json((await hiu.consentFetch(body)).data);
    if (a === 'hi-request') {
      // fresh keypair per request; store private so data-push can be decrypted, delete on revoke
      const kp = newKeyPair();
      await prisma.consentKey.create({
        data: { consentId: body.consentId ?? 'pending', requestId: body.requestId ?? crypto.randomUUID(), publicKey: kp.publicKey, privateKey: kp.privateKey, nonce: kp.nonce },
      });
      const withKeys = { ...body, keyMaterial: { publicKey: kp.publicKey, nonce: kp.nonce } };
      const r = await hiu.hiRequest(body.gatewayPayload ?? withKeys);
      return NextResponse.json({ gateway: (r as any).data, keyPair: kp });
    }
    if (a === 'keypair') {
      const kp = newKeyPair();
      return NextResponse.json(kp);
    }
    if (a === 'push-demo') {
      const rows = body.rows ?? [{ display: 'OPD' }];
      const sys = body.system ?? 'HIS';
      const conv = sys === 'LIMS' ? convertLIMS(rows) : sys === 'RIS' ? convertRIS(rows) : sys === 'PHARMACY' ? convertPharmacy(rows) : convertHIS(rows);
      return NextResponse.json({ bundle: conv, bundleEntries: conv.entry.length, encryptedPreview: encryptBundle(conv, {}).slice(0, 64) + '...' });
    }
    return NextResponse.json({ error: 'unknown action' }, { status: 400 });
  } catch (e: any) { return NextResponse.json({ error: e?.response?.data ?? e?.message }, { status: 500 }); }
}
