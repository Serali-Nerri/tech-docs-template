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
      text: Read full review
      link: /review

features:
  - title: Overview and requirements
    details: System background, goals, domain glossary, user roles, functional scope, and non-functional targets.
    link: /00-overview/
    linkText: Open overview
  - title: System architecture
    details: Runtime topology, component boundaries, security controls, and interface specifications.
    link: /03-architecture/system-overview
    linkText: View architecture
  - title: Reference and contracts
    details: Persistent data models, public API specifications, and runtime configuration variables.
    link: /04-reference/api-contract
    linkText: Open reference
  - title: Delivery and review
    details: Deployment procedures, QA acceptance records, release history, and compiled review views.
    link: /05-delivery/deployment-guide
    linkText: View delivery docs
---
