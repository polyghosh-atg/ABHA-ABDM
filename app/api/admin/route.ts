import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const facilityId = searchParams.get('facilityId');
  try {
    const [facilities, patients, contexts, consents, callbacks, claims] = await Promise.all([
      prisma.facility.findMany({ include: { systems: true }, orderBy: { createdAt: 'asc' } }),
      facilityId ? prisma.patientMaster.findMany({ where: { facilityId }, orderBy: { createdAt: 'desc' }, take: 100 }) : [],
      facilityId ? prisma.careContext.findMany({ where: { facilityId }, orderBy: { createdAt: 'desc' }, take: 100, include: { patient: true, system: true } }) : [],
      facilityId ? prisma.consent.findMany({ where: { facilityId }, orderBy: { createdAt: 'desc' }, take: 100 }) : [],
      prisma.callbackLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
      facilityId ? prisma.nhcxClaim.findMany({ where: { facilityId }, orderBy: { createdAt: 'desc' }, take: 100 }) : [],
    ]);
    return NextResponse.json({ facilities, patients, contexts, consents, callbacks, claims });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { kind, ...data } = body;
    if (kind === 'facility') {
      const f = await prisma.facility.create({
        data: { name: data.name, hfrId: data.hfrId, hipId: data.hipId, hiuId: data.hiuId || null },
      });
      // auto-create 4 default systems if requested
      if (data.withSystems) {
        for (const t of ['HIS', 'LIMS', 'RIS', 'PHARMACY']) {
          await prisma.softwareSystem.create({
            data: { facilityId: f.id, type: t, name: `${f.name}-${t}`, patientKey: t === 'HIS' ? 'mrn' : t === 'LIMS' ? 'labId' : t === 'RIS' ? 'radId' : 'rxId' },
          });
        }
      }
      return NextResponse.json(f);
    }
    if (kind === 'patient') {
      const p = await prisma.patientMaster.create({
        data: {
          facilityId: data.facilityId, abhaNumber: data.abhaNumber || null,
          abhaAddress: data.abhaAddress || null, name: data.name,
          mobile: data.mobile || null, systemIds: data.systemIds ?? {},
        },
      });
      return NextResponse.json(p);
    }
    if (kind === 'context') {
      const c = await prisma.careContext.create({
        data: {
          facilityId: data.facilityId, patientId: data.patientId,
          systemId: data.systemId || null, reference: data.reference,
          display: data.display, linked: data.linked ?? false, linkToken: data.linkToken || null,
        },
      });
      return NextResponse.json(c);
    }
    if (kind === 'nhcx') {
      const c = await prisma.nhcxClaim.create({
        data: {
          facilityId: data.facilityId, type: data.type, claimId: data.claimId,
          status: data.status ?? 'DRAFT', fhir: data.fhir ?? {}, payer: data.payer || null,
        },
      });
      return NextResponse.json(c);
    }
    return NextResponse.json({ error: 'unknown kind' }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'failed' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { kind, id, ...data } = body;
    if (kind === 'context-linked') {
      return NextResponse.json(await prisma.careContext.update({ where: { id }, data: { linked: data.linked, linkToken: data.linkToken ?? null } }));
    }
    if (kind === 'consent-status') {
      return NextResponse.json(await prisma.consent.update({ where: { id }, data: { status: data.status, dataErased: data.dataErased ?? undefined } }));
    }
    if (kind === 'nhcx-status') {
      return NextResponse.json(await prisma.nhcxClaim.update({ where: { id }, data: { status: data.status, fhir: data.fhir ?? undefined } }));
    }
    return NextResponse.json({ error: 'unknown kind' }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message }, { status: 500 });
  }
}
