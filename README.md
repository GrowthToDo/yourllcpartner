# yourllpartner

Website for Your LLC Partner (yourllcpartner.com). Astro, static. Netlify builds with `npm run build` and publishes `dist/`.

```
npm install
npm run dev      # local preview
npm run build    # production build
```

## Settings: `src/config.ts`
- `WA_NUMBER`: WhatsApp number, digits with country code. Empty = buttons go to the contact page.
- `WAITLIST_URL`: Apps Script web app for email sign-ups (`apps-script/waitlist.gs`).
- `NOINDEX`: keep `true` until the contact method and the preparer's facts are confirmed.
- `SHOW_EXPERIENCE_LINE`: keep `false` until the preparer confirms the 200+ figure.

## Content
- Services: `src/data/services.ts`
- Articles: `src/content/resources/*.md`
- Every deadline, fee or penalty needs an official source URL and the date checked.
