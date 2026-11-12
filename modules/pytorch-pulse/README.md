# PyTorch workspace

`pytorch-pulse` is a read-only operational workspace for the PyTorch team. It
organizes CI and QA, performance, release, CRCR, and delivery signals without
becoming the authority for any of those domains.

## Local prototype

With `DEMO_MODE=true`, the module serves an explicitly labelled fixture so the
information architecture can be reviewed without contacting an external system.
No fixture value represents production health.

## Data-source design

The PyTorch CI Dashboard MR provides a safe first producer for the CI, QA,
performance, and release-readiness portions of this module. Its FastAPI
service owns live source access, bounded caching, request coalescing, and
fixture fallback. Org Pulse must consume its published, read-only summaries;
it must not independently connect to GitLab, MongoDB, or JIRA.

| Domain | Existing producer contract | Org Pulse role |
| --- | --- | --- |
| CI | `GET /index.json`, `GET /builds/{file}` | Summarize build posture; link to detailed evidence |
| QA | Selected build report, `GET /jira/issues.json?build={file}` | Show selected-build test and known-issue posture |
| Performance | `GET /perf/perf_index.json`, run and comparison endpoints | Show run availability and comparison links |
| Release | Selected versioned build plus JIRA release-gate evidence | Surface the existing release-report conclusion; never re-score it |
| CRCR | HUD aggregate API, to be defined | Keep PR and nightly relay state separate; deep-link to HUD evidence |
| Delivery | Tracker aggregate, to be defined | Surface cross-domain blockers and ownership without replacing the tracker |

The local fixture represents this contract with sample values. It contains no
production health data and no access credentials.

## Snapshot contract

A future publisher can pre-compute and write an overview snapshot to:

```
pytorch-pulse/overview.json
```

The snapshot has this top-level shape:

```json
{
  "meta": { "generatedAt": "ISO-8601 timestamp" },
  "domains": [{ "id": "crcr", "name": "CRCR", "status": "healthy|attention|planned", "metrics": [] }],
  "actions": [],
  "sources": []
}
```

Each domain may also include a `surfaces` array describing the source view,
read-only endpoint pattern, and its purpose.

## Credentials and deployment boundary

Database and API credentials remain only with the source service. The existing
dashboard service uses a read-only MongoDB user and a dedicated GitLab
`read_api` token, while JIRA access is configured on that service. Do not copy
those values into Org Pulse, fixtures, source control, or browser code.

When an approved integration is ready, configure the source service endpoint
through the platform's secret/configuration mechanism and keep it server-side.
The app renders the bounded summary and source-system context only; it does not
trigger CI, mutate release state, or write back to GitHub, HUD, Grafana, JIRA,
or the Release Portal.
