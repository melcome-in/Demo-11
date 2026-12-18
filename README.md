# Haniya Noor & Rayyan Ahmed — Nikah Invitation (demo)

A wedding invitation website filled with fictional demo details. The names,
families, venue and phone numbers are made up.

## Run locally

From this folder:

```
npx serve -l 8080 .
```

Then open http://localhost:8080.

The script at the top of `index.html` only lets the site run on localhost and a
few listed addresses. Add your own address there before publishing.

## Files

```
index.html          page text and layout
css/style.css       all styles
js/main.js          opening, slideshow, countdown, photos, admin, PDF
js/music.js         background-music button
assets/             section backgrounds
assets/images/      demo wedding photos (sources in CREDITS.md)
wedding-card.jpg    file served by "Save the Wedding Card"
og-thumb.jpg        picture for shared links
```

`_backup-previous-version-2026-12-18.zip` holds the site as it was before the demo
details went in. Do not publish it.

## Sections

1. Opening screen with Enter button (opens by itself after 6 seconds)
2. Navigation and scroll progress bar
3. Hero: names, date strip, five-photo slideshow
4. Scrolling text band
5. Invitation note
6. Countdown to 25 July 2027, 11:00 AM IST
7. Events: Nikah 11:00 AM, Wedding Reception 6:30 PM
8. Family
9. Blessing photo
10. Footer: wedding card, PDF, @melcome.in line

There is no RSVP form or wishes wall on this site.

## Admin

There is no visible admin button. Add `?admin` or `#admin` to the end of the
address (http://localhost:8080/?admin) to get the PIN prompt. Photos uploaded
there replace the demo ones and are stored under `rayyan-haniya-demo` in the
database, separate from any other wedding.

## Outside services

Google Fonts, Firebase (uploaded photos and music), the media upload server and
Cloudflare Images, YouTube (music), cdnjs.cloudflare.com (PDF button).

Before publishing, change `og:image` and `twitter:image` in `index.html` to full
`https://` addresses so WhatsApp can show the preview picture.
