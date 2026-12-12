export const BRAND = 'Your LLC Partner';
export const WA_NUMBER: string = ''; // digits with country code
export const WAITLIST_URL =
  'https://script.google.com/macros/s/AKfycbzWgNu37UAni2yA1Z6N2FLRMg2pJ-eMwbOGJ_Mt7qxWYZgNkpAP5UhiymA4VL0LD2Vj/exec';
export const NOINDEX: boolean = false;
export const SHOW_EXPERIENCE_LINE: boolean = true;
export const EXPERIENCE_LINE =
  'Our team has worked on filings for 200+ foreign-owned US LLCs across the past 3 years.';

export const waLink = (text: string) =>
  WA_NUMBER ? `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}` : '/contact/';
