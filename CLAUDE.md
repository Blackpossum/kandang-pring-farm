# Kandang Pring Farm monorepo

Source of truth for this build: `docs/BUILD_BRIEF.md`. Read it fully before writing code and follow its sections in build order.

Hard rules:

- No `.env` files of any kind in this project (OWASP secrets management). Secrets come from Podman secrets mounted at `/run/secrets/<name>`, read by the API's SecretsService. Never add dotenv.
- Never print, log or commit secrets.
- Engineering principles in section 0.1 of the brief apply to every file (clarity, simplicity, small modules, atomic components, tokens from the Stitch design).
- Erwin writes the code with you as pair: explain each non-obvious decision briefly so he can defend it in an interview.
- Every change goes through a pull request; pushes to `develop` deploy to staging, `v*` tags promote to prod.
- Do not use the em dash character in any text, docs or UI copy.
