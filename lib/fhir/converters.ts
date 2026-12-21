// Pluggable FHIR R4 converters per system type -> NRCeS profiles.
// Each returns a Bundle; validate against NRCeS before push (PHR shows NA otherwise).
export type Bundle = { resourceType: 'Bundle'; type: string; entry: any[] };
const bundle = (entries: any[]): Bundle => ({ resourceType: 'Bundle', type: 'collection', entry: entries.map((r) => ({ resource: r })) });
export const convertHIS = (rows: any[]): Bundle =>
  bundle(rows.map((r) => ({ resourceType: 'Composition', status: 'final', type: { text: 'OPConsultNote' }, title: r.display ?? 'OPD', date: new Date().toISOString() })));
export const convertLIMS = (rows: any[]): Bundle =>
  bundle(rows.map((r) => ({ resourceType: 'DiagnosticReport', status: 'final', code: { text: r.display ?? 'Lab' } })));
export const convertRIS = (rows: any[]): Bundle =>
  bundle(rows.map((r) => ({ resourceType: 'ImagingStudy', status: 'available', description: r.display ?? 'Study' })));
export const convertPharmacy = (rows: any[]): Bundle =>
  bundle(rows.map((r) => ({ resourceType: 'MedicationRequest', status: 'active', intent: 'order', medicationCodeableConcept: { text: r.display ?? 'Rx' } })));
