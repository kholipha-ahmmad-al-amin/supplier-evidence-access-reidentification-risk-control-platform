import { describe, expect, it } from 'vitest';
import { ReidentificationRiskControlService } from '../domain.mjs';

function memoryStore() {
  let document = { cases: [] };
  return { read: () => JSON.parse(JSON.stringify(document)), write: (next) => { document = JSON.parse(JSON.stringify(next)); } };
}

function submitCase(service) {
  return service.submit({
    supplier: 'Risk Evidence Ltd', evidenceReference: 'EVD-775', dataScope: 'Supplier contact attributes', intendedRecipient: 'Quality assurance team'
  }, { id: 'owner-1', role: 'evidence_owner' });
}

describe('ReidentificationRiskControlService', () => {
  it('completes risk assessment through release authorization', () => {
    const service = new ReidentificationRiskControlService(memoryStore());
    const riskCase = submitCase(service);
    service.transition(riskCase.id, 'assess', { riskModelReference: 'RISK-775' }, { id: 'analyst-1', role: 'risk_analyst' });
    service.transition(riskCase.id, 'approve', { mitigationReference: 'MIT-775' }, { id: 'authority-1', role: 'privacy_authority' });
    service.transition(riskCase.id, 'challenge', { challengeReference: 'CHL-775' }, { id: 'tester-1', role: 'independent_tester' });
    const authorized = service.transition(riskCase.id, 'authorize', { authorizationReference: 'AUTH-775' }, { id: 'release-1', role: 'release_authority' });
    expect(authorized.status).toBe('authorized');
    expect(authorized.auditEvents).toHaveLength(5);
  });

  it('prevents bypassing the independent challenge and retains the prior state', () => {
    const service = new ReidentificationRiskControlService(memoryStore());
    const riskCase = submitCase(service);
    service.transition(riskCase.id, 'assess', { riskModelReference: 'RISK-775' }, { id: 'analyst-1', role: 'risk_analyst' });
    service.transition(riskCase.id, 'approve', { mitigationReference: 'MIT-775' }, { id: 'authority-1', role: 'privacy_authority' });
    expect(() => service.transition(riskCase.id, 'authorize', { authorizationReference: 'AUTH-775' }, { id: 'release-1', role: 'release_authority' })).toThrow('cannot authorize');
    expect(service.list()[0].status).toBe('approved');
  });
});
