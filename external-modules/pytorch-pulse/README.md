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

## Static-module contract

- `index.html` is the entry point expected by the Org Pulse static-module host.
- `app.js` loads the snapshot through a relative URL and renders it using DOM
  APIs, rather than inserting source data as HTML.
- The module responds to the host's `theme-change` message and the initial
  `?theme=dark` or `?theme=light` query parameter.
- No credentials, write controls, or direct connections to source systems are
  included in this package.
