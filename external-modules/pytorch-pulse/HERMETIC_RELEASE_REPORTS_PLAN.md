# PyTorch Hermetic Release Reports publishing plan

## Goal

Keep a versioned, read-only record of published PyTorch hermetic-release
reports in Org Pulse. A reader should be able to select a release, inspect the
original document, and trace exactly where that document came from. The module
must not turn report contents into a release decision or silently rewrite a
published report.

## Current implementation

The static module currently contains seven preserved report documents. Two
files are byte-identical 2.14.1 copies, so the manifest exposes six unique
releases. [`data/release-reports.json`](./data/release-reports.json) is the
catalogue of record; [`app.js`](./app.js) reads it and preserves the existing
short-form deep links for older reports.

Adding a release now requires an HTML report and one manifest entry rather than
a browser-code change. The target design adds package validation and pipeline
automation around that manifest.

## Useful links

| Resource | Link |
| --- | --- |
| Module package | [external-modules/pytorch-pulse](https://github.com/subinz1/rhai-org-pulse/tree/pytorch-pulse-static-module/external-modules/pytorch-pulse) |
| Report-view implementation | [`app.js`](https://github.com/subinz1/rhai-org-pulse/blob/pytorch-pulse-static-module/external-modules/pytorch-pulse/app.js) |
| Current registration values | [`module-registration.json`](https://github.com/subinz1/rhai-org-pulse/blob/pytorch-pulse-static-module/external-modules/pytorch-pulse/module-registration.json) |
| Shared Org Pulse route after registration | [PyTorch module](https://team-tracker.apps.int.spoke.prod.us-west-2.aws.paas.redhat.com/#/modules/pytorch) |
| PyTorch 2.11.0 report | [HTML](https://github.com/subinz1/rhai-org-pulse/blob/pytorch-pulse-static-module/external-modules/pytorch-pulse/reports/release_report_torch_2_11.html) |
| PyTorch 2.12.0 report | [HTML](https://github.com/subinz1/rhai-org-pulse/blob/pytorch-pulse-static-module/external-modules/pytorch-pulse/reports/release_report_torch_2_12.html) |
| PyTorch 2.12.1 report | [HTML](https://github.com/subinz1/rhai-org-pulse/blob/pytorch-pulse-static-module/external-modules/pytorch-pulse/reports/release_report_torch_2_12_1.html) |
| PyTorch 2.13.0 report | [HTML](https://github.com/subinz1/rhai-org-pulse/blob/pytorch-pulse-static-module/external-modules/pytorch-pulse/reports/release_report_torch_2_13.html) |
| PyTorch 2.14.0 report | [HTML](https://github.com/subinz1/rhai-org-pulse/blob/pytorch-pulse-static-module/external-modules/pytorch-pulse/reports/release_report_torch_2_14.html) |
| PyTorch 2.14.1 report | [HTML](https://github.com/subinz1/rhai-org-pulse/blob/pytorch-pulse-static-module/external-modules/pytorch-pulse/reports/release_report_torch_2_14_1.html) |
| PyTorch 2.15.0 report | [HTML](https://github.com/subinz1/rhai-org-pulse/blob/pytorch-pulse-static-module/external-modules/pytorch-pulse/reports/release_report_torch_2_15.html) |

## Target architecture

```text
Hermetic release pipeline
        |
        | writes one immutable HTML report and one manifest entry
        v
PyTorch Org Pulse module repository
  reports/release_report_torch_<version>.html
  data/release-reports.json
        |
        | validated pull request and merge
        v
Git Static module sync
        |
        v
Org Pulse report catalogue and document reader
```

The HTML document is the primary evidence. The manifest only answers how to
find, identify, order, and verify that document.

## Proposed manifest

Create `data/release-reports.json` with one entry per published report:

```json
{
  "schemaVersion": 1,
  "reports": [
    {
      "version": "2.16.0",
      "label": "PyTorch 2.16.0",
      "path": "reports/release_report_torch_2_16.html",
      "publishedAt": "2026-12-09T00:00:00Z",
      "sourceSha": "<40-character-pytorch-commit>",
      "sha256": "<report-file-sha256>"
    }
  ]
}
```

`version` is a complete semantic version, not a display-only value. The UI
sorts it semantically, uses it for deep links such as `#reports/2.16.0`, and
selects the newest version by default. `sha256` binds a manifest entry to the
exact committed document. `sourceSha` records the PyTorch revision represented
by the evidence when that revision is available from the release pipeline.

## Publishing phases

### Phase 0 — agree on the publishing boundary

Before automating publication, confirm all of the following:

- The hermetic-release pipeline is the only writer of new report entries.
- The module repository and Org Pulse deployment have the intended audience;
  reports must not contain credentials, private registry tokens, or unredacted
  internal-only information.
- Reports are append-only. A correction creates a new released version or
  documented revision; it does not replace a prior report in place.
- The existing external Red Hat logo dependency is either explicitly approved
  or vendored locally so a report remains readable without an external asset.
- The approved release owner and the Org Pulse module administrator are known.

**Exit criteria:** ownership, report audience, retention expectations, and
external-asset policy are documented.

### Phase 1 — introduce the manifest without changing evidence — completed

- Add `data/release-reports.json` using the seven existing documents.
- Replace the `reports` array in [`app.js`](./app.js) with a manifest fetch.
- Keep the current reader and release deep links working during the migration.
- Display only manifest-backed metadata outside the report frame.

**Exit criteria:** every current report is present exactly once, selecting a
report loads the existing HTML byte-for-byte, and a direct report URL remains
stable. The baseline has six unique catalogue records; the duplicate 2.14 HTML
file remains preserved but is not listed as a false 2.14.0 release.

### Phase 2 — validate the publication package

Add a repository validation command that checks:

- schema version, unique versions, valid semantic-version ordering, and
  required fields;
- each path stays under `reports/`, resolves to an existing HTML file, and
  matches the expected report title/version;
- each file's SHA-256 matches its manifest entry;
- report HTML has no executable scripts, event-handler attributes, or untrusted
  base URLs;
- external image, stylesheet, and link destinations comply with the approved
  asset policy.

The report frame should also use an explicit iframe sandbox policy appropriate
for static documents and allow only the navigation behavior the report needs.

**Exit criteria:** a malformed, missing, modified, or unsafe report fails
validation before it can be published.

### Phase 3 — automate report publication

- Make the hermetic-release pipeline generate the report file and manifest
  entry together.
- Calculate `sha256` from the final HTML and record the tested PyTorch SHA.
- Open a reviewable change against the module branch rather than allowing an
  unreviewed deployment write.
- Run the Phase 2 validator in that change.
- Merge, then trigger the Git Static module sync after the review is approved.

**Exit criteria:** adding a release requires no hand-editing of browser code
and produces one reviewable, reproducible publication change.

### Phase 4 — improve discovery without changing report semantics

- Keep the report catalogue chronological and make the newest version obvious.
- Support stable deep links to a specific report version.
- Show manifest metadata such as publication time, source revision, and
  document digest next to the selected report when available.
- Keep the report itself visually separate from Org Pulse chrome so readers can
  distinguish source evidence from the surrounding navigation.

**Exit criteria:** a release engineer can find a version, open its original
document, and identify its provenance without consulting source code.

### Phase 5 — operate and maintain

- Document the report-publishing owner, validation command, module-sync step,
  rollback procedure, and retention policy.
- Monitor failed Git Static syncs and report-validation failures.
- Periodically verify that report deep links and approved external assets still
  resolve.
- Keep a changelog of schema or policy changes; do not change existing report
  semantics silently.

**Exit criteria:** a new maintainer can publish a report or diagnose a failed
publication using documented, bounded steps.

## Publication checklist for one release

1. Generate the HTML from the approved hermetic-release workflow.
2. Name it `reports/release_report_torch_<version>.html`.
3. Add exactly one manifest entry with the semantic version, source SHA, and
   SHA-256 of the final HTML.
4. Run the report-package validator.
5. Review the change for source revision, report contents, and digest.
6. Merge the change to `pytorch-pulse-static-module`.
7. Trigger or wait for the Org Pulse Git Static module sync.
8. Open the specific deep link and verify the displayed document digest and
   release version match the merged manifest.

## Decisions still needed

1. Should reports remain on the fork branch or move to an organization-owned
   repository before they are broadly shared?
2. Which source revision should be authoritative when a report covers more
   than one build or package variant?
3. Is the existing hosted Red Hat logo acceptable, or should every asset be
   packaged locally?
4. Who approves a publication, and who is authorized to trigger the shared
   Org Pulse module sync?
5. How long should prior reports remain available, and what replaces an
   incorrect published report?
