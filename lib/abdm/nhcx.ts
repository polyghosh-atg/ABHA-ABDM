// NHCX ("M4") - separate sandbox hcxsbx, reuses ABDM clientId, needs M1 prod first.
// Flows: CoverageEligibilityRequest -> Claim(preauth) -> Claim(claim) -> Payment notice callback.
export const NHCX_BASE = process.env.NHCX_SBX ?? 'https://hcxsbx.abdm.gov.in';
export const nhcxFlows = ['COVERAGE', 'PREAUTH', 'CLAIM', 'PAYMENT'] as const;
