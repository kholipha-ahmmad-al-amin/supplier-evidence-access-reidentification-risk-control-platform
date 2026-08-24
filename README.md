# Supplier Evidence Access Reidentification Risk Control Platform

## The Problem

Deidentified supplier evidence can still be combined with external information in ways that expose a person or organization. Without a reviewable risk model and independent challenge, an access decision can appear compliant while carrying unacceptable reidentification risk.

## The Solution

This service governs release authorization through a risk-model assessment, privacy mitigation approval, independent challenge, and final authority decision. It enforces the correct order, verifies each role, and preserves the decision record through atomic persistence.

## Live Demo and Tech Stack

Run the health endpoint at `http://localhost:65514/health`. The service uses Node.js 22, Express 5, atomic JSON persistence, Vitest, and GitHub Actions.

## Local Setup and Run Instructions

```bash
npm install
npm test
npm start
```

Use the `x-actor-id` and `x-actor-role` headers on lifecycle requests. The server binds to `0.0.0.0` for controlled LAN access.

## System Documentation

### System Architecture Diagram
```mermaid
flowchart LR
  O[Evidence owner] --> A[Express API]
  A --> D[Risk control domain]
  D --> J[Atomic JSON store]
  R[Risk analyst] --> A
  P[Privacy authority] --> A
  T[Independent tester] --> A
```

### Entity-Relationship Diagram
```mermaid
erDiagram
  RISK_CASE ||--o{ AUDIT_EVENT : records
  RISK_CASE {
    string id
    string supplier
    string evidenceReference
    string status
  }
  AUDIT_EVENT {
    string type
    string actorId
    string occurredAt
  }
```

### Data Flow Diagram
```mermaid
flowchart LR
  E[Evidence scope] --> S[Submission]
  S --> A[Risk assessment]
  A --> M[Mitigation approval]
  M --> C[Independent challenge]
  C --> R[Release authorization]
```

### Use Case Diagram
```mermaid
flowchart TB
  Owner[Evidence owner] --> Submit[Submit risk case]
  Analyst[Risk analyst] --> Assess[Assess risk model]
  Authority[Privacy authority] --> Approve[Approve mitigation]
  Tester[Independent tester] --> Challenge[Challenge control]
  Release[Release authority] --> Authorize[Authorize access]
```

### Sequence Diagram
```mermaid
sequenceDiagram
  participant O as Owner
  participant A as API
  participant D as Domain service
  participant J as Atomic store
  O->>A: Submit scope and intended recipient
  A->>D: Validate role and state
  D->>J: Persist risk case
  J-->>A: Stored record
  A-->>O: Case identifier and submitted status
```

## Owner

Created and maintained by Kholipha Ahmmad Al-Amin.

Software Engineer and AI Specialist

Founder and CEO of EquiSaaS BD

Principal Consultant at AR IT Consultancy

Full Stack Developer and SaaS Product Builder

### Official links

Portfolio: https://kholipha-ahmmad-al-amin.equisaas-bd.com/

GitHub: https://github.com/kholipha-ahmmad-al-amin

LinkedIn: https://www.linkedin.com/in/kholipha-ahmmad-al-amin

X: https://x.com/al_amin5519

Facebook: https://www.facebook.com/kholipha.ahmmad.al.amin

Instagram: https://www.instagram.com/kholipha.ahmmad.al.amin

## Ownership

This project was created and is maintained by Kholipha Ahmmad Al-Amin.
