# Project Development Checklist

Progress is marked complete only after the work or test has actually been finished.

## Phase 1 — Project Setup

- [x] Create root project folder (the current workspace is intended to be the project root).
- [x] Initialize Git.
- [x] Create frontend folder.
- [x] Initialize Next.js using JavaScript.
- [x] Confirm TypeScript is not being used.
- [x] Install and configure Tailwind CSS.
- [x] Create backend folder.
- [x] Set up Python virtual environment.
- [x] Install FastAPI, Uvicorn, and cryptography.
- [x] Create requirements.txt.
- [x] Create .gitignore.
- [x] Create frontend and backend environment examples.

## Phase 2 — Backend Development

- [x] Create FastAPI application.
- [x] Implement health endpoint.
- [x] Implement DSA key generation.
- [x] Implement encrypted private-key export.
- [x] Implement public-key export.
- [x] Implement SHA-256 file hashing.
- [x] Implement digital signing.
- [x] Implement signature verification.
- [x] Implement upload validation.
- [x] Implement error handling.
- [x] Implement temporary file cleanup.
- [x] Test all backend endpoints.

## Phase 3 — Frontend Development

- [x] Create global layout.
- [x] Create homepage.
- [x] Create navigation.
- [x] Create key-generation page.
- [x] Create signing page.
- [x] Create verification page.
- [x] Create reusable file upload component.
- [x] Create loading indicators.
- [x] Create success and error states.
- [x] Implement file downloads.
- [x] Connect frontend to backend.
- [x] Make the UI responsive.

## Phase 4 — Integration and Security

- [x] Test frontend-backend communication.
- [x] Test successful signing.
- [x] Test successful verification.
- [x] Test tampered file verification.
- [x] Test incorrect public key.
- [x] Test incorrect private-key password.
- [x] Test corrupted signature.
- [x] Test invalid file uploads.
- [x] Review private-key handling.
- [x] Review CORS configuration.
- [x] Review secret management.
- [x] Confirm no sensitive files are committed.

## Phase 5 — Deployment

- [x] Prepare backend for Render.
- [ ] Deploy backend.
- [ ] Test deployed health endpoint.
- [x] Configure frontend API environment variable.
- [ ] Deploy frontend to Vercel.
- [x] Configure production CORS.
- [ ] Test deployed key generation.
- [ ] Test deployed signing.
- [ ] Test deployed verification.
- [ ] Test deployed tampering demonstration.

## Phase 6 — Documentation and Final Delivery

- [x] Complete README.md.
- [x] Document architecture.
- [x] Document cryptographic workflow.
- [x] Document API endpoints.
- [x] Document security limitations.
- [x] Add setup and deployment instructions.
- [ ] Perform final end-to-end test.
- [x] Review project folder structure.
- [x] Prepare final source code for submission.
- [ ] Confirm project is ready for demonstration.

## Progress notes

- Initial workspace inspection: empty directory; Node.js v22.17.1, npm 10.9.2, Python 3.13.5, and Git are available.
- Phase 1 setup completed and tested.
- The Next.js 16 frontend successfully passed `npm run build`.
- No `.ts` or `.tsx` files are present in the frontend.
- FastAPI dependencies were installed in `backend/.venv`.
- FastAPI `/health` returned `{"status":"ok"}` on port 8000.
- Next.js returned HTTP 200 on port 3000.
- Frontend lint and production build pass.
- Live `/health`, key generation, `/`, `/keys`, `/sign`, and `/verify` checks pass.
- Final backend suite passes: 6 tests covering health, key generation, signing, verification, tampering, wrong passwords, wrong public keys, corrupted signatures, and missing/invalid uploads.
- Final frontend lint and production build pass for `/`, `/keys`, `/sign`, and `/verify`.
- Render and Vercel configuration preparation is complete.
- Hosted deployment remains unchecked until hosting credentials and URLs are available.
- The project is being set up incrementally. Deployment and full application features are intentionally not marked complete at setup.
