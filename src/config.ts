export const BRAND = 'Your LLC Partner';
export const WA_NUMBER: string = '919400474785'; // digits with country code
export const WA_DISPLAY = '+91 94004 74785';
export const EMAIL = 'gautham@sellontube.com';
export const WAITLIST_URL =
  'https://script.google.com/macros/s/AKfycbzWgNu37UAni2yA1Z6N2FLRMg2pJ-eMwbOGJ_Mt7qxWYZgNkpAP5UhiymA4VL0LD2Vj/exec';
export const NOINDEX: boolean = false;
export const SHOW_EXPERIENCE_LINE: boolean = true;
export const EXPERIENCE_LINE =
  'Our team has worked on filings for 200+ foreign-owned US LLCs across the past 3 years, in earlier roles.';

export const waLink = (text: string) =>
  WA_NUMBER ? `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}` : '/contact/';

// Launch offer (owner, 2026-12-12). When 27 places are taken, or after 15 March 2027, set OFFER_ON to false.
export const OFFER_ON: boolean = true;
export const OFFER_HEADLINE = '2027 New Year offer: launch prices for the first 27 LLCs.';
export const OFFER_TERMS =
  'An LLC gets one of the 27 places when you accept our written quote. That place covers all its offer-price filings. The offer ends when the places are taken, or on 15 March 2027.';

// Google Analytics 4 measurement ID, for example G-XXXXXXXXXX. Empty = no analytics and no banner.
export const GA_ID: string = 'G-CHS7GKFG7D';
