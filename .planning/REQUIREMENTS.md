# Requirements: Stability & Bug Fixes

## 1. Skill Management (Habilidades)
- **FR-01**: Admin must be able to create new skills/roles via a dedicated manager.
- **FR-02**: Creation must handle `nome` and `descricao` fields correctly.
- **FR-03**: Error handling must be clear if a 400 error occurs.

## 2. Event Scheduling (Escalas)
- **FR-04**: Users must be able to confirm their presence in a scale.
- **FR-05**: Confirmation endpoint (`/api/eventos/escalas/:id/confirmar`) must receive a valid ID.

## 3. Member Registration
- **FR-06**: All profile fields (Birth Date, Tither info, Sacraments) must persist on save.
- **FR-07**: Backend must handle both `name` and `nome` to avoid payload mismatches.

## 4. Build Stability
- **NFR-01**: Frontend must pass `npm run build` [Strict Mode].
- **NFR-02**: Codebase should not have `any` types where domain types are available.
