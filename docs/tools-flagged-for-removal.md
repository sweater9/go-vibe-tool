# Tools flagged for removal (Jan 2, 2027)

**Nothing here has been removed.** This is a list for the owner to decide on. If a tool goes, keep its ID working by sending it to the replacement through `retiredTools` in `v2-tools.js`, as `password` → `password-studio` already does, so bookmarks, favourites and recently used lists still open something useful.

## Repeats of a bigger tool (9)

Each of these does part of what another tool on the site already does. Their own catalogue entries used to say "Consolidated … workspace", and several already open that workspace when you pick them.

| Tool | Already covered by |
| --- | --- |
| URL Cleaner | Link Fingerprint Inspector (URL & Link Studio) |
| UTM Builder | Link Fingerprint Inspector (URL & Link Studio) |
| Text Metadata Check | PII & Secret Redactor |
| Text Cleaner | Markdown & Text Studio |
| Case Converter | Markdown & Text Studio |
| Word & Reading Stats | Markdown & Text Studio |
| Compare Text | Markdown & Text Studio |
| Timestamp Converter | Universal Epoch & Time Matrix |
| Markdown Table ↔ Spreadsheet Formatter | Markdown Table ↔ CSV / Sheets Converter |

Removing all nine leaves 62 tools, so "50+ tools" on the homepage stays true.

## Tools that don't do what their name suggests (3)

- **Cookie Impact Estimator** (Privacy & Security). It looks for words like "analytics" or "session" in the lines you paste and labels them. It can't see a site's real cookies, and a compliance-sounding result from a word match could mislead someone into thinking a site is fine. Remove it, or rename it to something like "Cookie list sorter" and say plainly that it only sorts by keywords.
- **Semantic Keyword Density Balancer** (Writing & Text). It counts exact text matches; nothing in it is semantic. Rename it to "Keyword Counter", or remove it.
- **AI Writing Signals** (Agentic Tools). It already says "signals, not proof", but people tend to use tools like this to accuse someone of using AI. Consider removing it, or add a clearer warning that its result can't show who or what wrote a text.

## Worth a second look (2)

- **Habit Insights** (Productivity). It asks for sleep, exercise and focus numbers pasted as text, and it can't read what people record in Habit & Journal, which tracks different things. Either merge it into Habit & Journal (add sleep and focus fields there) or remove it.
- **Email Subject & Inbox Preview Clipper** (Writing & Text). It counts characters against two fixed limits. It's small but harmless; keep it only if it gets used.
