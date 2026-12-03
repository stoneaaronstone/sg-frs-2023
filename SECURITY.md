# Security policy

## Reporting a vulnerability

Use GitHub's **Report a vulnerability** feature on the repository Security tab for private reporting, if enabled.

If private vulnerability reporting is unavailable, contact the maintainer through GitHub before disclosing technical details publicly. Do not publish an unpatched vulnerability as a public issue.

## Scope

Reports are welcome for:
- application code and client-side input handling;
- service-worker caching and offline behaviour;
- static-site deployment and generated assets;
- GitHub Actions workflows and repository configuration; and
- accidental exposure of secrets or unintended data collection.

The application is a static client-side calculator hosted by GitHub Pages. This architecture does not guarantee that the browser, device, network or hosting platform is secure.

## What to include

- A concise description and potential impact.
- Affected URL, file, candidate/release version and browser/device.
- Reproduction steps using synthetic, non-identifiable values only.
- Suggested mitigation, if known.

## Do not include

Never submit patient-identifiable information, NRIC/FIN numbers, medical records, credentials, access tokens, private keys or confidential institutional information. Do not attach screenshots containing identifiers.

## Response expectations

The project is maintained independently and does not currently publish a guaranteed acknowledgement or remediation SLA. Reports will be assessed for reproducibility, severity, affected scope and feasible mitigation. A report is not confirmation that a vulnerability exists until it has been investigated.

## Clinical safety boundary

A security review does not establish clinical validity, regulatory approval or suitability for patient care. Conversely, a clinical review does not replace software security testing.
