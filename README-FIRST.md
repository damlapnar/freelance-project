# D’era House — Website handoff

Prepared 22 December 2026. This package contains the exact source and built output of the currently published new website, plus the preserved original site source. It contains no Git credentials, dependency directories or customer uploads.

## Owner summary / Dilan için

Yeni tasarım hazır ve aşağıdaki adreste yayımlanıyor. derapastryhouse.com için alan adı bağlantısı henüz tamamlanmadı. Eski site ayrı bir GitHub yedeğinde saklı. Bu paket kardeşine teknik aktarım içindir; dosyayı açmak veya bağlantıyı paylaşmak ana siteyi kendiliğinden değiştirmez.

New published website: https://dera-cakes-catering-preview.richdelta64.chatgpt.site
Existing live domain: https://derapastryhouse.com
Original repository: https://github.com/damlapnar/freelance-project
Verified original backup: https://github.com/damlapnar/freelance-project/tree/backup/live-before-redesign-2026-12-21
Original backup and original main HEAD verified as: 6c945bbd37d9208ab522a0d154b80f0978a76366
New source commit: 5af6e6e5a052ea9a6b1c9578f650992aeb6e44cb
Sites saved version: 35

## Recommended handoff: connect the existing deployed new website

The new site already runs on Sites with a Cloudflare Worker and an R2 binding named BUCKET. Its source is hosted separately from the old GitHub Pages repository. The shortest way to keep the new behavior is to finish the custom-domain setup, rather than overwrite the old repository.

Both derapastryhouse.com and www.derapastryhouse.com have been registered with the new host and were still pending domain / certificate validation at handoff. DNS targets are in DNS-records.csv. They were returned by the hosting service, not guessed. The account owner may need to refresh custom-domain validation in Sites after the DNS changes.

1. Export or copy the full current DNS zone before editing it. Keep those original A/AAAA/CNAME values for rollback.
2. Add the four TXT verification records listed in DNS-records.csv. GoDaddy's Host field normally uses the relative labels shown in that file.
3. Check domain verification and certificate readiness with the hosting service. Replace conflicting website apex A records with the two supplied A targets, and point www to the supplied CNAME when ready for cutover. Resolve any conflicting website AAAA/CNAME records as appropriate for this host; do not guess their current values.
4. Preserve all email, domain verification, MX, SPF, DKIM, DMARC and nameserver records unrelated to this website. Do not transfer the domain or change nameservers just for this connection.
5. Verify HTTPS, apex and www, page navigation, old URLs, the cake form and a real test request received by the business. Do not regard DNS propagation alone as a completed launch.
6. If there is an outage, restore the recorded original website DNS values. The original repository and backup are unchanged by this handoff.

DNS-records.csv and domain IDs are kept in the private handoff ZIP. The source/ directory is the root of this branch.



## If you want to keep GitHub Pages as the website host

GitHub Pages serves static HTML/CSS/JS; it does not execute this project's Worker or provide its R2 bucket. Copying public/ into Pages will reproduce much of the visual site, but photo uploads to /api/order-reference-photos will not work there. The old protected /api/reference-photos endpoint is also server-backed.

If choosing this route, work in a new branch or preview first. Recreate a supported upload backend, update the client API URLs and origin checks, then verify it before changing the Pages deployment. Alternatively, preserve the currently deployed new site and connect the domain as above. Do not delete the old site's CNAME, images, favicon files or unrelated assets blindly. Preserve original request URLs and existing ordering flows.

## Package layout

- source/public/: editable HTML, CSS, JS, images, local fonts, sitemap and robots.txt.
- source/worker/: Worker entry point and R2 photo handlers.
- source/app/, source/lib/, source/scripts/, source/vite.config.ts: framework/build support.
- source/package.json and package-lock.json: dependency versions.
- source/dist/client and source/dist/server: built files from the published source. dist/server/index.js is the Worker entry.
- source/original-source/: preserved original HTML/CSS/JS. This is not a complete replacement for the original repository's binary assets; use the verified original GitHub backup for a full rollback.
- source/.openai/hosting.json: existing Sites project identity and storage binding names. This is configuration, not an access credential. Do not reuse its identity to create an unrelated site.
- source-manifest.json: checksums for every included project file.

## Local development

Node >=22.13.0 is required by package.json. From source/ use npm ci, then npm run dev. The project uses Vinext, Vite and Cloudflare tooling. Build with npm run build. A static file server can preview most of public/ visually, but it cannot validate the Worker APIs.

For an independent Cloudflare deployment, review and adapt the existing Vite/Worker configuration and create an R2 bucket bound as BUCKET. Hosted Sites bindings and authentication headers are platform-managed; they are not portable credentials. The old protected upload handler expects Sites identity. The new customer upload flow is separate and uses short-lived upload sessions and private photo links.

## Important behavior to preserve

Brand on the website: D’era House. Domain: derapastryhouse.com.
Custom cakes remain a primary entry point. New Collections and original daily Bakery content are separate groups.
The round Order Now link opens the universal request chooser. Cake request links open the new cake planner; example photos are inspiration, not fixed products.
Cake options: 6 / 8 / 10 inches. Vanilla and chocolate have no flavor surcharge; other listed cake flavors +$10; ribbon +$15; gold flakes +$15. These extras are not a complete base cake quote.
Recommend three days' notice; urgent orders within 24 hours remain subject to availability. Do not enforce a blanket three-day date block.
All requests require Dilan's availability and price approval before payment. No automatic invoice, card charge or Square checkout is wired into these forms.

## Form delivery and checks still required

The new planners submit through the original site's Formspree endpoint, https://formspree.io/f/xrblplgz, using request-delivery.js. Photo links are included in the message. The service must return an explicit successful JSON acknowledgement before the UI says Request sent. Failure preserves the prepared request with an email/text fallback.

This endpoint was preserved from the original website. Its current configured recipient, plan limits, allowed domains and actual email delivery have NOT been verified in the Formspree account. Tests used mocked responses only, and no real customer inquiry or test email was sent. Before cutover, send one clearly labelled test with the owner's permission and confirm arrival in the correct business inbox. Do not infer delivery from the UI alone.

The original custom-order/contact forms and daily basket integrations remain in their preserved pages. Review them separately if changing providers.

## Photo upload and voice notes

The new photo flow accepts up to 3 photos, 5 MB each, through the Worker and R2. Upload sessions, size/type/origin checks, concurrent limits and private-link access were checked with synthetic files and in-memory R2 only. No real user photo was uploaded during verification. Do not claim a real device upload test has passed.

The original protected preview photo handler remains protected and is not replaced by a public listing. Neither handler provides a public directory of uploaded images.

Voice uses the browser's SpeechRecognition/webkitSpeechRecognition, not a recorded-audio upload or a general-purpose AI agent. Clearly recognized supported details auto-fill fields. Typed text also auto-fills after a short pause. Unsupported/ambiguous details stay for the customer to complete; an interactive conversational follow-up assistant is not implemented. Real iPhone microphone behavior has not been verified. Keep typing and keyboard dictation available.

## SEO / media launch checks

Marketing pages have individual titles, descriptions and canonical URLs for derapastryhouse.com. The sitemap includes information pages; planner pages remain noindex. The preview hostname has a noindex header rule in public/_headers. Verify both delivered HTML robots tags and HTTP X-Robots-Tag headers on the actual production domain after cutover. Confirm sitemap.xml and robots.txt, then inspect URLs in Search Console. A beautiful design or metadata does not guarantee search ranking.

GA4 G-KQT6NMKCEZ loads only on derapastryhouse.com / www.derapastryhouse.com. Verify actual production pageviews after launch.
Some images are external photographer inspiration, with sources in credits.html / cake-categories.js. Keep credits, review usage rights for publication and do not label inspiration images as completed D’era client events.
The homepage review cards were preserved from the old source. They are static, not a live Google reviews API feed. An unverified aggregate rating/count was removed from structured data. The social section embeds the original SnapWidget Instagram feed; check that it loads for customers.

## What was verified

- The old repository backup and main pointed to the same original commit when checked.
- The new source matches published version 35, commit 5af6e6e5a052ea9a6b1c9578f650992aeb6e44cb.
- Builds completed successfully before publication.
- Navigation and the new cake planner were inspected in the browser; public access without ChatGPT sign-in was observed after publication.
- Local links, metadata and sitemap were checked.
- Photo authorization/limits and request success/failure logic were tested with mocks.

Neither the domain cutover nor a real inbox-delivery / real-phone-microphone test has been completed. Please finish these checks before treating the commercial launch as complete.
