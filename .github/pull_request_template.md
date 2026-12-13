## Why

Explain the user problem, engineering constraint, or issue this pull request addresses.

## What changed

- Summarize the code, schema, or documentation updates in this pull request.

## Documentation impact

Check all documentation surfaces updated or verified in this pull request:

- [ ] Public overview, requirements, or architecture docs (`docs/00-*` through `docs/03-*`)
- [ ] API contract (`docs/public/openapi.yaml` and `docs/04-reference/api-contract.md`), data model, or configuration
- [ ] Delivery guide, acceptance record, or changelog (`docs/05-delivery/`)
- [ ] Internal engineering docs, ADRs, RFCs, or runbooks (`docs/internal/`)
- [ ] Registered any newly added pages in `docs/.vitepress/docs.manifest.json`
- [ ] No documentation change required (state why)

## Reviewer guide

Provide reviewers with direct review entry points and a concise reading map:

- Standalone HTML review file (`dist-review/spec-all.html` or `dist-review/spec-public.html`) as the primary reviewer entry point, plus optional companion `.md` bundle or `/review` preview URL.
- Chapter-by-chapter summary of changes for every modified documentation page.

## Verification

List exact commands run and their observed results:

- [ ] `npm run check:strict`
- [ ] `npm run compile`
- [ ] `npm run compile:public`
- [ ] `npm run build`
- [ ] `npm run build:public`
