import { randomUUID } from 'node:crypto';

const transitions = {
  assess: { role: 'risk_analyst', from: 'submitted', to: 'assessed', field: 'riskModelReference' },
  approve: { role: 'privacy_authority', from: 'assessed', to: 'approved', field: 'mitigationReference' },
  challenge: { role: 'independent_tester', from: 'approved', to: 'challenged', field: 'challengeReference' },
  authorize: { role: 'release_authority', from: 'challenged', to: 'authorized', field: 'authorizationReference' }
};

function requiredText(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} is required`);
  return value.trim();
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export class ReidentificationRiskControlService {
  constructor(store, clock = () => new Date().toISOString()) {
    this.store = store;
    this.clock = clock;
  }

  list() {
    return this.store.read().cases.map(clone);
  }

  submit(input, actor) {
    if (actor?.role !== 'evidence_owner') throw new Error('actor role evidence_owner is required');

    const occurredAt = this.clock();
    const riskCase = {
      id: randomUUID(),
      supplier: requiredText(input?.supplier, 'supplier'),
      evidenceReference: requiredText(input?.evidenceReference, 'evidence reference'),
      dataScope: requiredText(input?.dataScope, 'data scope'),
      intendedRecipient: requiredText(input?.intendedRecipient, 'intended recipient'),
      status: 'submitted',
      createdAt: occurredAt,
      updatedAt: occurredAt,
      auditEvents: [{ type: 'risk_submitted', actorId: requiredText(actor.id, 'actor id'), occurredAt }]
    };

    const document = this.store.read();
    document.cases.push(riskCase);
    this.store.write(document);
    return clone(riskCase);
  }

  transition(id, action, input, actor) {
    const rule = transitions[action];
    if (!rule) throw new Error('unsupported risk-control action');
    if (actor?.role !== rule.role) throw new Error(`actor role ${rule.role} is required`);

    const document = this.store.read();
    const riskCase = document.cases.find((entry) => entry.id === id);
    if (!riskCase) throw new Error('risk-control case not found');
    if (riskCase.status !== rule.from) throw new Error(`cannot ${action} a case in ${riskCase.status} status`);

    const occurredAt = this.clock();
    riskCase.status = rule.to;
    riskCase.updatedAt = occurredAt;
    riskCase[rule.field] = requiredText(input?.[rule.field], rule.field);
    riskCase.auditEvents.push({ type: `risk_${rule.to}`, actorId: requiredText(actor.id, 'actor id'), occurredAt });
    this.store.write(document);
    return clone(riskCase);
  }
}
