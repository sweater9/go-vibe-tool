# Privacy and ads wording: draft for the owner's approval

**Status: draft only. Nothing on the live site has been changed by this file.** Review the wording, change anything that isn't true for how you run the site, and get legal advice on the privacy notice before publishing. Once approved, the copy below goes into `index.html`, `play/index.html` and `privacy.html`.

## Why

Three places currently say different things:

| Where | What it says now |
| --- | --- |
| Homepage privacy panel (`index.html`) | "Our browser-based tools process your files and information directly on your device … Our tools also work without an internet connection", with the badges "On-device processing" and "Works offline". No conditions. |
| Homepage About (`index.html`) | "Where technically possible, processing stays in your browser." |
| Privacy notice (`privacy.html`, Oct 2026) | Processing in the browser "where practical"; Cloudflare Web Analytics on every page; Google AdSense being prepared. |
| Play (`play/index.html`) | "No ads. Never, not between games." The homepage `<head>` already carries an AdSense account ID. |

The suggestion is one accurate claim, used everywhere.

## 1. Homepage privacy panel

Paragraph:

> Most GoVibeTool tools run entirely in your browser, so the files and text you work on are never uploaded to us. Tools that need the internet say so on the tool. Many tools keep working offline once you have opened them, and tools with large engines, such as the PDF Editor, show a Save for offline button. No account is needed.

Badges:

- ✓ Files stay on your device
- ✓ Many tools work offline
- ✓ No account required

## 2. Homepage About, point 02

> **Keep sensitive work local.** Most tools process everything in your browser. Any tool that needs to reach the internet says so.

## 3. Play page

If the games site will stay ad-free:

> No ads in the games, ever. No sign-up.

If ads may run on the games site later, remove "Never, not between games" and use:

> No sign-up, and your progress stays on your device.

## 4. Privacy notice: new and changed sections

Keep the existing sections, update "Last updated", and add the following.

**What we don't collect.** We don't ask for an account, and the files and text you put into browser-based tools are processed on your device and are not sent to us.

**Cookies and browser storage.** GoVibeTool itself does not set advertising or tracking cookies. The site uses your browser's local storage and Cache Storage to remember settings, favourites, recently used tools and game progress, and to save files so that tools work offline. This data stays on your device. You can remove it at any time by clearing this site's data in your browser. If advertising is enabled, Google and its partners may set cookies; see "Analytics and advertising".

**Analytics.** Cloudflare Web Analytics measures page loads and performance. It does not use cookies and does not record the contents of tools. *(Owner: confirm this matches your Cloudflare settings.)*

**How long data is kept.** We don't keep the content you use in tools. Hosting and analytics providers keep technical request data for the periods set in their own policies. *(Owner: add the retention periods if you know them.)*

**Your rights.** Depending on where you live, including the EU, UK and California, you may have rights to access, correct or delete personal information, to object to or limit some processing, and to opt out of the "sale" or "sharing" of personal information for advertising. Because we hold no account data, most requests will be about advertising and analytics providers, but you can contact us at the contact page and we will help. *(Owner: if you have users in the EU or UK, name who runs the site and how to reach them, and state the legal basis for analytics and ads, usually consent for ads and legitimate interest for basic analytics.)*

**Consent for ads.** Before any advertising script loads in regions where consent is required, we will show a consent choice, and ads will not load unless you agree. You can change your choice at any time from a link in the footer. *(Owner: add that footer link when ads go live.)*

**Children.** GoVibeTool is a general-audience site and is not directed at children under 13. We don't knowingly collect personal information from children.

**Changes.** When this notice changes in a meaningful way, we will update the date above and note the change at the top of this page.

## 5. Not in this draft

- A cookie consent banner. It should only be added together with ads, and the existing `docs/adsense-consent-integration.md` already plans it.
