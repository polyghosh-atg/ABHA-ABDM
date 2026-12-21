import { prisma } from './db';
// Central patient master: ABHA -> {HIS, LIMS, RIS, PHARMACY} ids. Create once, reuse everywhere.
export async function upsertMaster(facilityId: string, abha: { abhaNumber?: string; abhaAddress?: string; name: string; mobile?: string }, systemIds: Record<string, string>) {
  const existing = abha.abhaNumber
    ? await prisma.patientMaster.findFirst({ where: { facilityId, abhaNumber: abha.abhaNumber } })
    : null;
  if (existing) {
    return prisma.patientMaster.update({
      where: { id: existing.id },
      data: { systemIds: { ...(existing.systemIds as object), ...systemIds } },
    });
  }
  return prisma.patientMaster.create({ data: { facilityId, ...abha, systemIds } });
}
export async function findByAbha(facilityId: string, abhaNumber: string) {
  return prisma.patientMaster.findFirst({ where: { facilityId, abhaNumber } });
}
