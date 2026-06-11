# App Store listing — copy/paste into App Store Connect

> Public App Store **Name** must be globally unique ("Roku Remote" is taken).
> Recommended: **Simple Roku Remote**. Alternates: "Roku Remote — LAN", "TV Remote for Roku", "RokuCast Remote".
> The on-device home-screen name stays "Roku Remote" (from app.json) — only the listing Name must be unique.

## Name (max 30 chars)
Simple Roku Remote

## Subtitle (max 30 chars)
Wi-Fi remote for Roku TVs

## Promotional text (max 170 chars — editable anytime without review)
Control your Roku TV from your iPhone over Wi-Fi. Auto-finds your TV, mirrors the physical remote, and adds quick app launching and search. No setup, no account.

## Keywords (max 100 chars, comma-separated, no spaces)
roku,tv remote,remote control,philips,smart tv,wifi,streaming,clicker,tv control,onn,tcl,hisense

## Description (max 4000 chars)
Simple Roku Remote turns your iPhone into a clean, fast remote for any Roku-powered TV on your Wi-Fi network — including Philips, TCL, Hisense, onn, and Roku-brand TVs.

It looks and works like the physical remote you already know, with nothing extra to learn.

FEATURES
• Auto-discovery — finds your Roku TV on your Wi-Fi automatically; no IP addresses to type in.
• Familiar layout — D-pad with OK, Back, and Home, exactly like the real remote.
• Volume & power — volume up/down, mute, and power, with press-and-hold support.
• Playback controls — play/pause, rewind, and fast-forward.
• App shortcuts — launch Netflix, Prime Video, Disney+, YouTube, and your other installed channels with one tap.
• Search — type on your phone to search across your TV instantly.
• Remembers your TV — reconnects automatically the next time you open the app.
• Haptic feedback — every button press feels responsive.

PRIVATE BY DESIGN
The app talks directly to your TV over your local Wi-Fi network. There are no accounts, no ads, and no tracking — and none of your data ever leaves your network. (See our privacy policy.)

REQUIREMENTS
• A Roku-powered TV (e.g. Philips, TCL, Hisense, onn, Roku-brand) on the same Wi-Fi network as your iPhone.
• On the TV, "Control by mobile apps" must allow network access (Settings → System → Advanced system settings → Control by mobile apps → Network access → Permissive). The app shows a reminder if it's restricted.

Not affiliated with, or endorsed by, Roku, Inc. "Roku" is a trademark of Roku, Inc. — used here only to describe compatibility.

## Support URL (required)
(Use a simple page or your GitHub repo, e.g. https://github.com/<you>/roku-remote — or a mailto page.)

## Marketing URL (optional)
(Leave blank or link a landing page.)

## Privacy Policy URL (required)
(Host store/privacy-policy.html and paste the public URL here. See hosting note below.)

## App Privacy questionnaire
- Data collection: **No, we do not collect data from this app.** (Select "Data Not Collected".)

## Category
Primary: Utilities  (Alternative: Entertainment)

## Age rating
4+  (no objectionable content)

## App Review notes (paste into "Notes" at submission)
This app is a LAN remote control for Roku-powered TVs. It communicates directly with the TV over the local Wi-Fi network using Roku's External Control Protocol (HTTP on port 8060). The iOS Local Network permission is required to discover and send button commands to the TV; it is used for no other purpose. To test: connect the review device to the same Wi-Fi as a Roku TV, open the app, allow Local Network access, and the TV will be found automatically. No login is required.

---

## How to host the privacy policy (quick options)
1. **GitHub Pages**: put `privacy-policy.html` in a repo, enable Pages (Settings → Pages), URL becomes
   `https://<user>.github.io/<repo>/privacy-policy.html`.
2. **GitHub Gist**: create a public gist with the HTML, then open it via https://htmlpreview.github.io/ (or use the raw URL).
3. Any static host (Netlify drop, Vercel, Cloudflare Pages) — drag the file in and use the generated URL.
