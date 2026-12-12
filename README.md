# yourllpartner

Landing page for the Form 5472 filing service (LLC Support). Static HTML, no build step. Netlify publishes `public/`.

Contact buttons: set `WA_NUMBER` (digits with country code) near the bottom of `public/index.html`.

Email sign-ups: the form posts to the Apps Script in `apps-script/waitlist.gs`, which adds rows to the Waitlist tab of the index sheet. Set `WAITLIST_URL` in `public/index.html`.
