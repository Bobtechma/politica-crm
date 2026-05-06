# Task: Enhancing Donor and Voter Forms

## Goal
Improve data quality, TSE compliance, and UX for the `DoadorModal` and `EleitorModal` components.

## Phase 1: Backend Infrastructure (Apoiador -> Doador Link)
- [x] Check backend models and controllers.
- [ ] Add `apoiadorId` to `Doador` model in `backend/src/models/Doador.ts`.
- [ ] Define association in `backend/src/models/index.ts`.
- [ ] Update `DoadorController.criar` to receive and save `apoiadorId`.

## Phase 2: DoadorModal Enhancements
- [ ] Implement input masks for CPF, WhatsApp, and CEP.
- [ ] Add Volunteer (Apoiador) selector dropdown (fetching from `/apoiadores`).
- [ ] Ensure "Natureza da Doação" and "Origem do Recurso" have clear labels and relevant presets.
- [ ] Add mandatory validation for Bairro/CEP if address is partially filled.

## Phase 3: EleitorModal Refinements
- [ ] Add mandatory validation for "Bairro" when address is provided.
- [ ] Improve layout of "Vínculo e Inteligência" section to be more compact/intuitive.
- [ ] Ensure masks are consistently applied on paste/auto-fill.

## Phase 4: Financial Automation Verification
- [ ] Verify that `DoadorController` correctly registers the `Contribuicao` when `valorInicial` is provided. (Logic exists, just need to confirm).

## Verification (UAT)
- [ ] Register a Voter with full address -> Success.
- [ ] Register a Voter with Título only -> Success.
- [ ] Register a Donor with Volunteer link -> Success.
- [ ] Verify duplicate CPF warning in both forms.
- [ ] Check if Contribution is created for new Donor.
