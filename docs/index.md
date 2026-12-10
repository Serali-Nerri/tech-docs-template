---
layout: home
title: "{{PROJECT_NAME}}"
doc_type: overview
audience: public
status: template
owner: "{{OWNER}}"
updated: "2026-12-10"

hero:
  name: "{{PROJECT_NAME}}"
  text: "Technical documentation"
  tagline: "{{PROJECT_SUMMARY}}"
  actions:
    - theme: brand
      text: Read the overview
      link: /00-overview/
    - theme: alt
      text: Run the quickstart
      link: /01-getting-started/quickstart
    - theme: alt
      text: Inspect the API contract
      link: /04-reference/api-contract

features:
  - title: System architecture
    details: Module boundaries, runtime data flow, security controls, and UI specifications.
    link: /03-architecture/system-overview
    linkText: View architecture
  - title: API and data contracts
    details: Entity schemas, state transitions, environment configuration, and an OpenAPI 3.1 specification.
    link: /04-reference/api-contract
    linkText: Open reference
  - title: Deployment and acceptance
    details: Production topology, upgrade procedures, QA sign-off criteria, and release history.
    link: /05-delivery/deployment-guide
    linkText: View delivery docs
---
