# PyTorch Pulse module

This directory is a self-contained, read-only Org Pulse module. The platform
serves `index.html` from this directory after cloning the configured Git
repository.

## Register in Org Pulse

Create a **Git Static** module in Settings with these values after this branch
is published:

| Field | Value |
| --- | --- |
| Name | PyTorch |
| Slug | `pytorch` |
| Git URL | `https://github.com/subinz1/rhai-org-pulse.git` |
| Branch | `pytorch-pulse-static-module` |
| Subdirectory | `external-modules/pytorch-pulse` |

The module is intentionally driven by `data/snapshot.json`. Its current
contents are a labelled integration fixture: they document source ownership and
the intended read-only contract, and do not report production health. A future
publisher can replace that file with a validated snapshot without changing the
browser application.

## Hermetic release reports

The **Hermetic release reports** view keeps the supplied static release reports
under `reports/` and renders the selected report in an isolated frame. The
reports are not transformed into module data: their content remains unchanged,
and this module does not calculate or approve the release status they show.

The manifest-backed catalogue covers PyTorch 2.11.0, 2.12.0, 2.12.1, 2.13.0,
2.14.1, and 2.15.0. The two checked-in 2.14 report files are byte-identical and
both describe 2.14.1; the catalogue intentionally exposes a single canonical
2.14.1 entry without deleting the preserved duplicate source file.

To add a future release, place the report in `reports/` and add one complete
semantic-version entry to `data/release-reports.json`. The entry records the
report path, source revision, primary pipeline, upstream release link, and
SHA-256 digest; `app.js` reads the manifest and needs no release-specific edit.

The intended manifest-based publishing flow, validation boundary, and release
checklist are documented in [Hermetic Release Reports publishing plan](./HERMETIC_RELEASE_REPORTS_PLAN.md).

## Static-module contract

- `index.html` is the entry point expected by the Org Pulse static-module host.
- `app.js` loads the snapshot through a relative URL and renders it using DOM
  APIs, rather than inserting source data as HTML; it also selects the
  self-contained release-report documents.
- The module responds to the host's `theme-change` message and the initial
  `?theme=dark` or `?theme=light` query parameter.
- No credentials, write controls, or direct connections to source systems are
  included in this package.
