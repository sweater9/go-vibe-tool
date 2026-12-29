# Offline readiness indicators

A small pill beside the heading of the PDF Editor, PDF Compare and the game workspaces (2048, Daily Word, Logic Crypt, Taiwanese Mahjong, Vibe Arcade) says whether that feature works offline. It is not shown on homepage tiles.

| Status | Meaning |
| --- | --- |
| Works offline | A service worker is active **and** every file the feature needs is present in Cache Storage. |
| Save for offline | The feature has optional offline files the user can save (PDF engine, fonts and character maps) and some are not saved yet. The pill is a button: pressing it asks the site's service worker to save them (about 4 MB for the PDF engine), then the pill re-checks. *Prepare offline* in a Media Tools page still works too. |
| Needs internet | No active worker (for example a first visit), or files a page needs are missing (evicted, or not yet loaded). Visiting the page online fills them. |
| Checking offline use | The first answer is not known yet. It settles in a few seconds and is re-checked on focus, on online/offline changes, and when the worker is replaced or updated. |

Rules: the answer comes from `caches.keys()` and the worker registration, never from `navigator.onLine`. The script (`offline-status.js`) only reads; it never registers workers or writes caches itself (the Save button only sends the file list to the worker, which saves it), so the caching strategy is unchanged. Each page lists what it needs in `data-offline-assets`; `tests/offline-status.mjs` fails if a page loads a file it does not declare, or declares a file that is not precached. The PDF engine list is read from `tools/v9-media/vendor-assets.json` (`vendor/pdf/*`).

Known limits: Ready is a presence check, not a content hash check (the media worker verifies hashes when it downloads). The status is per browser profile; private windows and storage clearing return the page to "Needs internet".
