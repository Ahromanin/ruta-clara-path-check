# Ruta Clara · local migration path review

[Open the free pilot](https://ruta-clara-path-check.adrianromanin.chatgpt.site) · [Practical guide](https://ruta-clara-path-check.adrianromanin.chatgpt.site/guide)

[Guía en español: revisar rutas antes de una migración](GUIA.es.md)

[Download the free review engine and synthetic example](https://github.com/Ahromanin/ruta-clara-path-check/releases/tag/v0.1.0) · [View the sample report source](sample-report.html)

The sample is invented: six paths, four with blockers, one to review and one with no implemented rule triggered. Download `sample-report.html` from the release and open it locally to inspect the report before trying the checker. It is not a customer case or a measured migration outcome.

Review selected SharePoint/OneDrive file-name restrictions, proposed destination path lengths, optional local sync lengths and case collisions. The browser pilot processes paths locally and exports a readable HTML report. It does not upload your inventory or connect to a tenant.

This repository contains the original free checking engine and its tests. Node.js 22 or later: `node --test path-check.test.mjs`. Example:

```js
import {analyze, reportHtml} from './path-check.mjs';
const review = analyze(['Finance/Report.xlsx', 'Clients/CON.txt'], 'sites/Team/Shared Documents');
console.log(review.summary);
// reportHtml(review) returns a local HTML report. Treat the inventory as confidential.
```

The source folder itself is excluded by the browser folder picker; empty folders are not enumerated. Paste relative folder paths ending in `/` if you need to review them. At most 10,000 paths per run. Lengths use conservative UTF-16 units; direct library URLs are decoded once, while literal relative filenames are not URL-decoded.

No source files are changed. No existing destination, permissions, metadata, sizes, retention policy, live import or complete platform compatibility is checked. A clear result is not a migration guarantee. Microsoft’s free [SharePoint Migration Tool](https://learn.microsoft.com/en-us/sharepointmigration/introducing-the-sharepoint-migration-tool) may already cover your needs. This tool is independent of Microsoft.

## Feedback wanted

If you prepare small migrations, does the report help explain a concrete issue to a client? What is missing compared with your existing free workflow? [Open a redacted use case](https://github.com/Ahromanin/ruta-clara-path-check/issues). Please use invented paths and never share client data.

We are testing interest in a US$19 one-time offline consultant kit. The paid kit is not yet available; there is no checkout or preorder. The free tool and HTML reports are usable now. Interest, stars and downloads are not presented as sales.

Current comparison: [Local Preflight](https://localpreflight.com/) offers a free local folder checker with full CSV export, and [Five Number tools](https://tools.fivenumber.com/) includes a free name/path validator. Check these alternatives before deciding whether this pilot adds anything to your workflow. We are looking for evidence of an unmet client-reporting need; local processing alone is not a unique feature.

Rules reviewed 8 December 2026: [name restrictions](https://support.microsoft.com/en-us/onedrive/restrictions-and-limitations-in-onedrive-and-sharepoint), [cloud limits](https://learn.microsoft.com/en-us/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-limits), [desktop compatibility](https://support.microsoft.com/en-au/onedrive/what-are-file-path-length-limits). See the implementation and tests for exact scope.
