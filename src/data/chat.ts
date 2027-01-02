// Chat answer bank. Wording approved in strategy/chatbot-qa-bank.md (keep the two in step).
// Prices, offer and contact details come from services.ts and config.ts, so the chat never
// shows a different price from the pricing page.
// Rules: every tax fact here is already on a service page with its IRS source; no CA/CPA/EA claim;
// never name the preparer or a former employer; never promise Form 5472 to a multi-member LLC.
import { services } from './services';
import { S } from './sources';
import { EMAIL, OFFER_ON, OFFER_HEADLINE, OFFER_TERMS, SHOW_EXPERIENCE_LINE, EXPERIENCE_LINE, waLink } from '../config';

type Link = { label: string; href: string };
type Chip = { label: string; go: string };
type Answer = {
  service?: boolean; title?: string; text: string; keywords?: string[]; cta?: Link[]; chips?: Chip[];
  generic?: boolean; smalltalk?: boolean; focusInput?: boolean;
};

const svc = (slug: string) => services.find((s) => s.slug === slug)!;
/** "$149 offer price (usually $249)" or "from $499", same rules as Price.astro */
const price = (slug: string) => {
  const s = svc(slug);
  const show = (v: string) => `${s.flat ? '' : 'from '}${v}`;
  return OFFER_ON && s.offer ? `${show(s.offer)} offer price (usually ${show(s.price)})` : show(s.price);
};
const page = (slug: string) => `/services/${slug}/`;
const wa = (label: string, text: string): Link => ({ label, href: waLink(text) });
const mail: Link = { label: 'Email us', href: `mailto:${EMAIL}` };
const ask5472 = wa('Ask on WhatsApp', "Hi, I need Form 5472 filed for my LLC. What do you need from me to start?");
const askWa = wa('Message us on WhatsApp', 'Hi, I have a question about my LLC filing.');

const DEFAULT_CHIPS: Chip[] = [
  { label: 'What do I need?', go: 'FLOW' },
  { label: 'Prices', go: 'PRICE' },
  { label: 'Talk to a person', go: 'HUMAN' },
];

/** Country names people type. Weak keywords: a real topic in the same message wins. */
const COUNTRIES = ['india', 'canada', 'united kingdom', 'uk', 'england', 'spain', 'uae', 'dubai', 'australia', 'new zealand', 'singapore', 'malaysia', 'mexico', 'germany', 'france', 'italy', 'portugal', 'netherlands', 'belgium', 'switzerland', 'austria', 'ireland', 'sweden', 'norway', 'denmark', 'finland', 'poland', 'romania', 'greece', 'turkey', 'ukraine', 'estonia', 'israel', 'nigeria', 'kenya', 'ghana', 'south africa', 'egypt', 'morocco', 'pakistan', 'bangladesh', 'sri lanka', 'nepal', 'indonesia', 'philippines', 'thailand', 'vietnam', 'china', 'hong kong', 'taiwan', 'japan', 'korea', 'brazil', 'argentina', 'colombia', 'chile', 'peru', 'saudi arabia', 'qatar'];

const A: Record<string, Answer> = {};

/* ---------- guided flow ---------- */
A.FLOW = {
  title: 'Help me choose', generic: true,
  text: 'What do you need help with?',
  keywords: ['help', 'not sure', 'what do i need', 'where do i start', 'what should i file', 'what do i file', 'which form', 'what form', 'what do you do', 'what you do', 'what do you offer', 'service do you offer', 'services do you offer', 'your service', 'services', 'confused', 'guide me', 'what exactly do you', 'you guys do', 'where do i begin', 'where to begin', 'dont know what', 'do not know what', 'what to do', 'what now'],
  chips: [
    { label: 'The yearly filing for my LLC', go: 'FLOW2' },
    { label: 'Do I need to file at all?', go: 'NEED' },
    { label: 'Prices', go: 'PRICE' },
    { label: 'Missed years or an IRS letter', go: 'LATE' },
    { label: 'Forming an LLC, EIN or bank account', go: 'FORMATION' },
    { label: 'Something else', go: 'ASK' },
  ],
};
A.FLOW2 = {
  text: 'How many owners does your LLC have?',
  chips: [
    { label: 'Just me', go: 'F5472' },
    { label: 'Two or more', go: 'M1065' },
    { label: 'Not sure', go: 'HUMAN' },
  ],
};
A.ASK = {
  text: "Type your question in the box below. If we have no ready answer, you can message us and a person will reply.",
  focusInput: true,
  chips: [{ label: 'Prices', go: 'PRICE' }, { label: 'Talk to a person', go: 'HUMAN' }],
};

/* ---------- services ---------- */
A.F5472 = {
  service: true, title: 'Form 5472 filing',
  text: `**Form 5472 filing** is for a single-member US LLC owned by someone who lives outside the US.
We prepare Form 5472 with the pro forma Form 1120 for tax year 2026. You check and approve it, then we fax it to the IRS and send you the fax report.
**Price:** ${price('form-5472-filing')}, when your only dealings with the LLC are money in and money out. From $349 with loans, related companies or imports.`,
  keywords: ['!5472', 'form 5472', 'pro forma', 'proforma', '1120', 'single member', 'single-member', 'smllc', 'sole owner', 'only owner', 'foreign owned', 'foreign-owned', 'disregarded entity', 'yearly filing', 'annual filing', 'annual tax filing', 'tax filing', 'file my llc', 'file for my llc', 'file taxes for my llc', 'llc tax return', 'llc return', 'llc taxes', 'tax return', 'file my taxes', 'what is included', "what's included", 'whats included'],
  cta: [ask5472, { label: 'What is included', href: page('form-5472-filing') }],
  chips: [
    { label: 'Do I need to file?', go: 'NEED' },
    { label: 'When is it due?', go: 'DEADLINE' },
    { label: 'How it works', go: 'PROCESS' },
  ],
};
A.REL = {
  title: 'Loans and related companies',
  text: `If you lent money to the LLC, or the LLC paid your family or your other company, or bought from them, those are related dealings.
**Form 5472 with related dealings** is from $349. Tell us about the loans or payments. We confirm the price in writing before you pay.`,
  keywords: ['!loan', '!lent', 'lend', 'owner draw', 'capital i put', 'capital contribution', 'money i put', 'put in money', 'borrow', 'related party', 'related parties', 'related company', 'related dealing', 'my other company', 'my indian company', 'my company in', 'parent company', 'family member', 'my family', 'my own company', 'own company', 'inventory from', 'bought inventory', 'lent money', 'loaned', 'loan to my llc', 'import', 'bought from', 'paid my', 'transfer pricing'],
  cta: [wa('Ask on WhatsApp', "Hi, I need Form 5472 filed, and my LLC has related dealings. What do you need from me to start?"), { label: 'See pricing', href: '/pricing/' }],
  chips: [{ label: 'Check my transactions', go: 'NEED' }, { label: 'Talk to a person', go: 'HUMAN' }],
};
A.X7004 = {
  service: true, title: 'Extension (Form 7004)',
  text: `**Form 7004** gives your LLC more time to file Form 5472 (with the pro forma 1120) or Form 1065. It must be sent by the original due date.
It gives more time to file, not more time to pay any tax due.
**Price:** ${price('form-7004-extension')}, as an add-on to our Form 5472 filing.
Your personal Form 1040-NR uses a different form (4868).`,
  keywords: ['!7004', '!extension', '6 month', 'six month', 'not ready with', 'extend', 'more time', 'extra time', 'need time', 'delay filing', 'postpone', 'cant file on time', 'not ready in time'],
  cta: [wa('Ask on WhatsApp', "Hi, I'd like a Form 7004 extension for my LLC."), { label: 'About Form 7004', href: page('form-7004-extension') }],
  chips: [{ label: 'When is it due?', go: 'DEADLINE' }, { label: 'Form 5472 filing', go: 'F5472' }],
};
A.M1065 = {
  service: true, title: 'LLC with two or more owners',
  text: `An LLC with two or more owners usually files a partnership return: **Form 1065**, with a Schedule K-1 for each partner. We take on simple cases and tell you early if yours is not one.
**Price:** ${price('form-1065-filing')}. We confirm your case fits and give the final price in writing.
Prepared and reviewed by our team. You approve before we file. If the LLC has US business income and foreign partners, Forms 8804 and 8805 are part of the price, once we confirm your case fits. Not for treaty positions or a partner's own US return (Form 1040-NR).
**Date promise and refund:** send complete documents by 1 March 2027 and we file by the IRS due date, 15 March 2027. Send them earlier and we file earlier. If we miss that date, we refund our fee. The refund does not cover IRS penalties.
If your documents arrive after 1 March, we file Form 7004 by 15 March 2027. It extends the time to file the 1065 and to send K-1s to partners, generally to 15 September 2027. It does not extend time to pay tax. The refund promise does not apply to late documents.
For calendar tax year 2026, Form 1065 is due 15 March 2027.`,
  keywords: ['!1065', 'k-1', 'k1', 'k 1', 'partnership', 'partner', 'multi member', 'multi-member', 'multimember', 'two owner', '2 owner', 'two member', '2 member', 'three owner', 'more than one owner', 'co-founder', 'cofounder', 'co founder', 'my friend and i', 'we are two', 'two of us', 'two partners', '2 partner', '3 partner', 'three partner', '3 owner', '3 member', 'co-owner', 'co owner', 'coowner', 'jointly owned', 'owned by two', '50/50', 'business partner', '8804', '8805'],
  cta: [wa('Ask on WhatsApp', "Hi, my LLC has more than one owner. Can you help with Form 1065?"), { label: 'About Form 1065', href: page('form-1065-filing') }],
  chips: [{ label: 'When is it due?', go: 'DEADLINE' }, { label: 'Talk to a person', go: 'HUMAN' }],
};
A.NR1040 = {
  service: true, title: 'Personal return (1040-NR)',
  text: `Some LLC owners must also file a personal US return, **Form 1040-NR**. Not every owner does: it depends on your US-source income and whether you are engaged in a US trade or business. Ask us whether your case fits.
For tax year 2026 it is due 15 April 2027 if you had wages with US tax withheld, otherwise 15 June 2027. If you have a US office, use 15 April.`,
  keywords: ['!1040', '1040-nr', '1040nr', '1040 nr', '!personal return', '!nonresident alien', '!individual tax return', 'personal tax return', 'personal us tax return', 'personal us return', 'personal us tax', 'personal tax', 'personal us return', 'personally', 'myself file', 'individual return', 'individual tax', 'nonresident return', 'non resident return', 'my own return', 'owner return', '4868'],
  cta: [wa('Ask on WhatsApp', "Hi, do I need to file Form 1040-NR as an LLC owner?"), { label: 'Read the 1040-NR guide', href: '/resources/form-1040-nr-llc-owner/' }],
  chips: [{ label: 'Form 5472 filing', go: 'F5472' }, { label: 'Talk to a person', go: 'HUMAN' }],
};

/* ---------- prices ---------- */
A.PRICE = {
  title: 'Prices', generic: true,
  text: `Our prices for tax year 2026:
- Form 5472, standard: ${price('form-5472-filing')}
- Form 5472 with related dealings: from $349
- Form 7004 extension: ${price('form-7004-extension')}, add-on
- Form 1065, two or more owners: ${price('form-1065-filing')}
You get the price and terms in writing before you pay.${OFFER_ON ? `\n${OFFER_HEADLINE}` : ''}`,
  keywords: ['price', 'pricing', 'cost', 'how much', 'fee', 'charge', 'rate card', 'kitna', 'kitne', 'paisa', 'paise', 'budget', 'expensive', 'cheap', 'affordable', 'quote', 'quotation', 'package', 'plan', 'your rate', 'what are your rate', 'what do you take', 'hidden', 'cheaper'],
  cta: [wa('Ask on WhatsApp', "Hi, I need my LLC filing done. What do you need from me to start?"), { label: 'See pricing', href: '/pricing/' }],
  chips: [
    { label: 'Offer terms', go: 'OFFER' },
    { label: 'Payment and refund', go: 'PAY' },
    { label: 'What do I need?', go: 'FLOW' },
  ],
};
A.OFFER = {
  title: 'Launch offer',
  text: OFFER_ON
    ? `${OFFER_HEADLINE}\n${OFFER_TERMS}\nForm 5472 filing: ${price('form-5472-filing')}.`
    : 'There is no offer running now. Our prices are on the pricing page.',
  keywords: ['offer', 'discount', 'promo', 'promotion', 'coupon', 'coupon code', 'promo code', 'deal', 'launch', 'first 27', '27 llc', '27 place', 'new year', 'early bird', 'special price', 'spot left', 'place left', 'founding'],
  cta: [ask5472, { label: 'See pricing', href: '/pricing/' }],
  chips: [{ label: 'All prices', go: 'PRICE' }, { label: 'Talk to a person', go: 'HUMAN' }],
};
A.PAY = {
  title: 'Payment and refund',
  text: `You pay the full fee before we prepare your forms. Where a price says "From", we tell you your exact price before you pay. For payment options, message us.
**Date promise and refund:**
- Single-member LLC (Form 5472 and related services): send complete documents by 1 April 2027 and we file by the IRS due date, 15 April 2027. Send them earlier and we file earlier.
- LLC with two or more owners (Form 1065): send complete documents by 1 March 2027 and we file by the IRS due date, 15 March 2027. Send them earlier and we file earlier.
If we miss that date, we refund our fee. The refund does not cover IRS penalties.
If your documents arrive after 1 March, we file Form 7004 by 15 March 2027. It extends the time to file the 1065 and to send K-1s to partners, generally to 15 September 2027. It does not extend time to pay tax. The refund promise does not apply to late documents.`,
  keywords: ['pay', 'payment', 'paypal', 'card', 'credit card', 'bank transfer', 'wire', 'wise', 'upi', 'invoice', 'refund', 'money back', 'guarantee', 'guaranteed', 'advance', 'upfront'],
  cta: [wa('Ask on WhatsApp', 'Hi, I have a question about payment.'), { label: 'See pricing', href: '/pricing/' }],
  chips: [{ label: 'Prices', go: 'PRICE' }, { label: 'How it works', go: 'PROCESS' }],
};

/* ---------- do I need to file, dates, penalty ---------- */
A.NEED = {
  title: 'Do I need to file?',
  text: `Often yes. A foreign-owned single-member LLC may need Form 5472 even with no income, if money moved between you and the LLC. Money you paid to form or fund the LLC can count.
Our free check asks a few questions and tells you if you likely need to file. Your answers stay in your browser.`,
  keywords: ['need to file', 'have to file', 'must i file', 'should i file', 'do i file', 'required to file', 'filing compulsory', 'filing mandatory', 'filing required', 'need filing', 'mandatory', 'compulsory', 'no income', 'zero income', 'no revenue', 'zero revenue', 'no sale', 'zero sale', 'any sale', 'any income', 'any revenue', 'any transaction', '0 transaction', '0 income', '0 revenue', '0 sale', 'income nahi', 'file karna padega', 'karna padega', 'no transaction', 'no activity', 'zero activity', '0 activity', 'any activity', 'nothing happened', 'dormant', 'inactive', 'no money', 'made nothing', 'doing nothing', 'sitting there', 'without income', 'without us income', 'no us income', 'covered by', 'apply to me', 'does this apply', 'need to report', 'send anything to', 'not active', 'never used', 'did nothing', 'no business', 'no profit', 'loss', 'nil return', 'nil', 'zero return', 'empty llc', 'not started', 'reportable', 'is it required', 'is filing required', 'still need to file'],
  cta: [
    { label: 'Check if I need to file', href: '/tools/do-i-need-to-file/' },
    { label: 'Check my transactions', href: '/tools/form-5472-reportable-transactions/' },
  ],
  chips: [{ label: 'Form 5472 filing', go: 'F5472' }, { label: 'When is it due?', go: 'DEADLINE' }, { label: 'Talk to a person', go: 'HUMAN' }],
};
A.COUNTRY = {
  title: 'Do you serve my country?',
  text: `Yes, in most cases. We work with owners who live outside the US, are not US citizens or US tax residents, and own the LLC themselves.
We file US forms only. Your home country has its own rules for a US LLC, so ask a local adviser about those.`,
  keywords: ['!do you serve', '!which countries', '!which country', '!my country', '~i live in', '~living in', '~i am from', '~im from', '~resident of', '~citizen of', 'outside the us', 'work with client in', ...COUNTRIES.map((c) => `~${c}`)],
  cta: [wa('Ask on WhatsApp', 'Hi, I live outside the US and own a US LLC. Can you do my 2026 filing?'), { label: 'Country guides', href: '/us-llc-tax/' }],
  chips: [{ label: 'Do I need to file?', go: 'NEED' }, { label: 'Prices', go: 'PRICE' }],
};
A.NEW26 = {
  title: 'LLC formed in 2026',
  text: `A new LLC can have a filing for its first year. Money you paid to form or fund the LLC in 2026 can be reportable, even with no sales.
Our free check helps you see whether you likely need to file.`,
  keywords: ['!formed in 2026', '!formed my llc in 2026', '!opened in 2026', '!opened my llc in 2026', '!started in 2026', '!registered in 2026', '!created in 2026', '!formed this year', '!formed last year', 'first year', 'first time filing', 'first filing', 'just formed'],
  cta: [{ label: 'Check if I need to file', href: '/tools/do-i-need-to-file/' }, ask5472],
  chips: [{ label: 'Form 5472 filing', go: 'F5472' }, { label: 'When is it due?', go: 'DEADLINE' }],
};
A.OLDER = {
  title: 'LLC formed before 2026',
  text: `We can look at your 2026 filing. Each tax year is a separate filing, so check whether an earlier year was also due.
If an earlier year was due and not filed, a US CPA or EA handles that one. You can still book your 2026 filing with us.`,
  keywords: ['!formed in 2025', '!opened in 2025', '!started in 2025', '!registered in 2025', '!created in 2025', '!since 2025', '!formed in 2024', '!opened in 2024', '!started in 2024', '!registered in 2024', '!created in 2024', '!since 2024'],
  cta: [wa('Ask about my 2026 filing', 'Hi, my LLC was formed before 2026. Can you do its 2026 filing?'), mail],
  chips: [{ label: 'Do I need to file?', go: 'NEED' }, { label: 'Prices', go: 'PRICE' }],
};
A.SPECIAL = {
  title: 'More than one LLC, a married couple, or a closed LLC',
  text: `We look at these cases one by one. Tell us how many LLCs there are, who owns each one and whether any has closed. We say whether your case fits, and the price, before you pay.`,
  keywords: ['!two llc', '!2 llc', '!three llc', '!3 llc', '!second llc', '!multiple llc', '!several llc', '!husband and wife', '!wife and i', '!husband and i', '!me and my wife', '!me and my husband', '!married couple', '!my spouse', '!closed my llc', '!llc is closed', '!dissolved my llc', '!closed in 2026', '!dissolved in 2026'],
  cta: [wa('Ask on WhatsApp', 'Hi, I have a question about my LLC. Here is how it is owned:'), mail],
  chips: [{ label: 'Prices', go: 'PRICE' }, { label: 'When is it due?', go: 'DEADLINE' }],
};
A.DEADLINE = {
  title: 'Due dates',
  text: `For calendar tax year 2026:
- Form 5472 with pro forma 1120: 15 April 2027
- Form 1065: 15 March 2027
- Form 1040-NR: 15 April 2027 with wages subject to US withholding (use this date too if you have a US office), otherwise 15 June 2027
A Form 7004 extension must be sent by the original due date. Our deadlines page lists the IRS sources and state dates.`,
  keywords: ['!deadline', '!due date', '~due', 'before it becomes late', 'how many days do i have', 'date to file', 'cutoff for', 'last date', 'when to file', 'when do i file', 'when should i file', 'when is it', 'by when', 'what date', 'time left', 'how much time', '~april', '~march', '~june', 'tax season', 'cutoff', 'cut off', 'time limit'],
  cta: [{ label: 'See all deadlines', href: '/tools/llc-tax-deadlines/' }, ask5472],
  chips: [{ label: 'Extension (Form 7004)', go: 'X7004' }, { label: 'Penalty for not filing', go: 'PENALTY' }],
};
A.PENALTY = {
  title: 'Penalty for not filing',
  text: `The IRS can charge **$25,000** when Form 5472 is not filed when due.
For Form 1065 returns due in 2027, the late penalty is $260 for each partner for each month or part of a month, up to 12 months.
Sources: IRS Instructions for Form 5472 and IRS Revenue Procedure 2025-32.`,
  keywords: ['!penalty', '!penalties', '!fine', 'fined', 'how bad', 'cancel my llc', 'irs cancel', 'if i skip', 'late penalty', 'penalty for late', 'how much penalty', 'late fee', 'fined', '25000', '25 000', '$25', '25k', 'what happens if', 'if i dont file', 'if i do not file', 'not filing', 'dont file', 'skip filing', 'consequence', 'punish', 'jail', 'trouble'],
  cta: [{ label: 'IRS source', href: S.i5472[1] }, ask5472],
  chips: [{ label: 'When is it due?', go: 'DEADLINE' }, { label: 'Missed earlier years', go: 'LATE' }],
};

/* ---------- what we do not do ---------- */
A.LATE = {
  title: 'Missed or late years',
  text: `We file tax year 2026 only. We do not handle missed years or late filings.
For earlier years that were due and not filed, please see a CPA or EA soon. You can still book your 2026 filing with us.`,
  keywords: ['late', '!missed', 'missing', '!back filing', '!back year', 'past year', 'previous year', 'prior year', 'earlier year', 'old year', 'backlog', 'catch up', 'didnt file', 'did not file', 'never filed', 'not filed', 'filed nothing', 'nothing filed', 'forgot', 'forgot to file', '!missed deadline', '!missed the deadline', '2019', '2020', '2021', '2022', 'overdue', 'delinquent', '2023', '2024', '2025 return', '2025 tax', '2025 filing', '2025 form', 'for 2025', 'file 2025', 'filed 2025', 'year 2025', '!deadline passed', '!already passed', '!past the date', 'did not know', 'didnt know', '!remove penalty', 'penalty removal', 'waive', 'after deadline', 'streamlined', 'reasonable cause', 'abate', 'abatement'],
  cta: [wa('Ask about my 2026 filing', 'Hi, an earlier year was not filed. I want to ask about my 2026 filing only.'), mail],
  chips: [{ label: 'What we do file', go: 'F5472' }, { label: 'Penalty for not filing', go: 'PENALTY' }],
};
A.IRSLETTER = {
  title: 'IRS letters and notices',
  text: `We do not handle IRS letters or penalty notices, and we do not represent you before the IRS.
Please see a CPA or EA soon, because IRS letters can carry deadlines.`,
  keywords: ['!irs letter', '!notice', '!penalty notice', 'envelope', 'internal revenue service', 'letter from irs', 'letter from the irs', 'got a letter', 'received a letter', 'cp 15', 'cp15', 'cp 215', 'audit', 'represent', 'representation', 'power of attorney', '2848', 'irs sent', 'irs is asking', 'irs contacted', 'irs called', 'penalty letter'],
  chips: [{ label: 'What we do file', go: 'F5472' }, { label: 'Talk to a person', go: 'HUMAN' }],
};
A.ADVICE = {
  title: 'Tax advice',
  text: `We do not give legal or income tax advice, or take treaty positions.
If you need advice on how much tax you owe, whether your income is effectively connected, or your LLC has a US office or US staff, please see a CPA or EA.`,
  keywords: ['advice', 'advise', 'tax planning', 'save tax', 'reduce tax', 'reduce my tax', 'save my tax', 'lower my tax', 'minimize tax', 'minimise tax', 'avoid tax', 'how much tax', 'should i pay tax', 'pay tax in', 'tax in my country', 'tax will i pay', 'owe tax', 'tax rate', 'treaty', 'dtaa', 'double tax', 'taxed twice', 'tax twice', 'eci', 'effectively connected', 'us office', 'us staff', 'us employee', 'employee in the us', 'office in the us', 'nexus', 'sales tax', 'gst', 'income tax in india', 'tax in canada', 'cra', 'hmrc', 'itr', 'withholding', 'should i elect', 's corp', 'c corp', '8832', '2553', 'lawyer', 'legal'],
  cta: [wa('Ask about the filing itself', 'Hi, I have a question about the 2026 filing for my LLC.'), mail],
  chips: [{ label: 'What we do file', go: 'F5472' }, { label: 'Talk to a person', go: 'HUMAN' }],
};
A.FORMATION = {
  title: 'Forming an LLC, EIN or bank',
  text: `We do not form LLCs, get EINs or ITINs, act as registered agent, or open bank accounts.
We prepare the yearly US tax filings for an LLC you already own. Already have the LLC? Ask about its 2026 filing.`,
  keywords: ['form an llc', 'form a llc', 'form llc', 'formation', 'open the llc', 'open an llc for me', 'dont have one yet', 'dont have an llc', 'no llc yet', 'register an llc', 'register llc', 'registration', 'incorporate', 'open an llc', 'open llc', 'start an llc', 'start a llc', 'set up an llc', 'setup llc', 'new llc', 'create llc', 'ein', 'itin', 'ss-4', 'ss4', 'bank account', 'open a bank', 'mercury', 'relay', 'payoneer', '~stripe', 'registered agent', 'virtual address', 'boi', 'dissolve', 'close my llc', 'close llc'],
  cta: [wa('Ask about my 2026 filing', 'Hi, I already have a US LLC. Can you file for 2026?'), mail],
  chips: [{ label: 'What we do file', go: 'F5472' }, { label: 'Talk to a person', go: 'HUMAN' }],
};
A.STATE = {
  title: 'State filings',
  text: `We do not file state annual reports or pay state taxes for you.
Our free tools list state due dates and work out Delaware franchise tax.`,
  keywords: ['~state', 'state annual', 'state filing', 'state tax', 'annual report', 'franchise tax', 'delaware', 'wyoming', 'new mexico', 'florida', 'texas', 'annual fee', 'state fee', '$300', 'secretary of state', 'sos', 'renewal', 'license fee', 'good standing'],
  cta: [{ label: 'See deadlines', href: '/tools/llc-tax-deadlines/' }, { label: 'Delaware tax calculator', href: '/tools/delaware-franchise-tax-calculator/' }],
  chips: [{ label: 'Federal filing (Form 5472)', go: 'F5472' }, { label: 'Free tools', go: 'TOOLS' }],
};

/* ---------- how it works, trust ---------- */
A.PROCESS = {
  title: 'How it works',
  text: `Four steps:
- **Check:** tell us about your LLC. We reply within two working days and say whether your case fits.
- **Agree:** you get the price and terms in writing, and consent to us handling your data. You pay the full fee before we prepare your forms.
- **Send documents:** once we agree the work, send your 2026 statements with the upload instructions we give you.
- **Approve and file:** you review and sign. We fax it to the IRS and send you the fax report.
For Form 5472, we check the bank statements of every LLC that had transactions in 2026. An LLC with no money in or out in 2026 (including owner contributions or loans) skips this step. You confirm "no activity" in writing when you start.
A foreign-owned single-member LLC cannot e-file Form 5472. It goes by fax or mail. The fax report shows it went through; it is not an IRS acceptance.`,
  keywords: ['how does it work', 'how it work', 'how do you work', '!process', 'procedure', 'step', 'next step', 'how to start', 'get started', 'what happens next', 'what happen next', 'happens after', 'what will i get', 'what do i get', 'deliverable', 'copy of the filed', 'copy of the return', 'copy of filing', 'where to upload', 'have the quote', 'kya process', 'process kya', 'onboard', 'fax', 'by mail', 'post', 'e-file', 'efile', 'electronically', 'online', 'submit', 'proof', 'confirmation', 'acknowledgement', 'acknowledgment', 'received it', 'sign', 'signature', 'review', 'approve'],
  cta: [{ label: 'How we review a filing', href: '/how-we-review/' }, askWa],
  chips: [{ label: 'What documents?', go: 'DOCS' }, { label: 'How long does it take?', go: 'TIME' }, { label: 'Prices', go: 'PRICE' }],
};
A.DOCS = {
  title: 'Documents we need',
  text: `We ask for:
- The LLC's formation and EIN documents
- Statements for each account the LLC used (an LLC with no money in or out in 2026 skips this and confirms "no activity" in writing)
- Your identity and address details
- Copies of earlier filings, if any
Please do not send them yet. We ask for your written consent first, then send upload instructions.`,
  keywords: ['document', 'docs', 'paper', 'paperwork', 'what do you need from me', 'what you need from me', 'what info', 'information needed', 'statement', 'bank statement', 'requirement', 'checklist', 'what to send', 'what should i send', 'what do i send', 'passport', 'ein letter', 'cp 575', 'cp575'],
  cta: [{ label: 'How we handle documents', href: '/security/' }, askWa],
  chips: [{ label: 'How it works', go: 'PROCESS' }, { label: 'Is my data safe?', go: 'SECURITY' }],
};
A.TIME = {
  title: 'How long it takes',
  text: `We reply within two working days.
Single-member LLC (Form 5472): send complete documents by 1 April 2027 and we file by the IRS due date, 15 April 2027. Send them earlier and we file earlier.
Two or more owners (Form 1065): send complete documents by 1 March 2027 and we file by the IRS due date, 15 March 2027. Send them earlier and we file earlier.
If we miss that date, we refund our fee. The refund does not cover IRS penalties.
If your documents arrive after 1 March, we file Form 7004 by 15 March 2027. It extends the time to file the 1065 and to send K-1s to partners, generally to 15 September 2027. It does not extend time to pay tax. The refund promise does not apply to late documents.`,
  keywords: ['how long', 'how fast', 'how quick', 'how soon', 'turnaround', 'time take', 'time does it take', 'how many day', 'reply time', 'response time', 'when will you reply', 'when will i hear', 'urgent', 'asap', 'this week', 'by tomorrow', 'by next week', 'quickly', 'fast', 'kitna time', 'kitne din'],
  cta: [askWa],
  chips: [{ label: 'How it works', go: 'PROCESS' }, { label: 'Prices', go: 'PRICE' }],
};
A.WHO = {
  title: 'Who we are',
  text: `Your LLC Partner is a small, new service run by Gautham and Sathyanand.
For Form 5472, your preparer is based in India and holds an IRS Preparer Tax Identification Number (PTIN). For Form 1065, our team prepares the return. When your case needs a CPA or EA, we say so.${SHOW_EXPERIENCE_LINE ? `\n${EXPERIENCE_LINE}` : ''}`,
  keywords: ['who are you', 'who is this', 'who is behind', 'who run', 'about you', 'real people', 'you guys based', '~based', 'how many companies', 'how many client', 'how many llc', 'who prepare', 'who will prepare', 'who files', '!cpa', 'ca', 'chartered accountant', 'enrolled agent', 'ea', 'accountant', '!qualified', 'qualification', '!certified', '!licensed', 'license', 'credential', 'ptin', 'experience', 'experienced', 'trust', 'legit', 'genuine', 'scam', 'fraud', 'reliable', 'testimonial', 'where are you based', 'based in', 'located', 'location'],
  cta: [{ label: 'How we review a filing', href: '/how-we-review/' }, askWa],
  chips: [{ label: 'How it works', go: 'PROCESS' }, { label: 'Prices', go: 'PRICE' }],
};
A.SECURITY = {
  title: 'Is my data safe?',
  text: `Please do not send documents, passport details or ID numbers by chat, WhatsApp or email.
We ask for your written consent first, then send upload instructions. We never ask for bank or payment logins or passwords.
What you type in this chat stays in your browser. We do not receive or store it.`,
  keywords: ['safe', 'secure', 'security', 'privacy', 'private', 'confidential', 'data', 'protect', 'gdpr', 'leak', 'upload', 'secure to send', 'safe to send', 'store my', 'keep my', 'delete my', 'send my passport', 'send passport', 'email my', 'whatsapp my', 'share my', 'login', 'password', 'bank login'],
  cta: [{ label: 'How we handle documents', href: '/security/' }, askWa, mail],
  chips: [{ label: 'Documents we need', go: 'DOCS' }, { label: 'Talk to a person', go: 'HUMAN' }],
};

/* ---------- tools ---------- */
A.RATES = {
  title: 'Exchange rates',
  text: 'Our free converter turns amounts into US dollars with IRS yearly average rates, and makes a rate schedule for your records.',
  keywords: ['!exchange rate', 'which rate', 'conversion rate', 'convert', 'conversion', 'currency', 'inr', 'rupee', 'cad', 'canadian dollar', 'gbp', 'pound', 'euro', 'aed', 'dirham', '~usd', '~dollar', 'forex'],
  cta: [{ label: 'Open the converter', href: '/tools/irs-exchange-rates/' }],
  chips: [{ label: 'Free tools', go: 'TOOLS' }, { label: 'Form 5472 filing', go: 'F5472' }],
};
A.TOOLS = {
  title: 'Free tools',
  text: `Free tools, no sign-up:
- Do I need to file?
- Form 5472 transaction checker
- IRS exchange rate converter
- Delaware franchise tax calculator
- LLC tax deadlines`,
  keywords: ['tool', 'calculator', 'checker', 'free check', 'free tool', 'resource', 'guide', 'calendar'],
  cta: [{ label: 'See all tools', href: '/tools/' }],
  chips: DEFAULT_CHIPS,
};

/* ---------- people, small talk, fallbacks ---------- */
A.HUMAN = {
  title: 'Talk to a person', generic: true,
  text: `Message us on WhatsApp or email us. We reply within two working days.
Please do not send documents or ID numbers in a message.`,
  keywords: ['human', 'person', 'agent', 'someone', 'talk to', 'speak to', 'speak with', 'call', 'phone', 'number', 'contact', 'whatsapp', 'whats app', 'email', 'mail', 'reach you', 'reach out', 'meeting', 'connect me', 'real person', 'not helping', 'real human', 'talk to sales', 'sales team', 'book', 'appointment', 'consultation', 'consult', 'gautham', 'sathyanand'],
  cta: [askWa, mail],
  chips: [{ label: 'What do I need?', go: 'FLOW' }, { label: 'Prices', go: 'PRICE' }],
};
A.HI = {
  smalltalk: true,
  text: 'Hello. What can we help with?',
  keywords: ['hi', 'hii', 'hello', 'helo', 'hey', 'hiya', 'namaste', 'good morning', 'good afternoon', 'good evening', 'yo', 'sup', 'hola'],
  chips: DEFAULT_CHIPS,
};
A.THANKS = {
  smalltalk: true,
  text: 'Glad to help. Anything else?',
  keywords: ['thanks', 'thank you', 'thank u', 'thx', 'ty', 'cheers', 'ok thanks', 'great', 'bye', 'goodbye', 'ok', 'okay', 'cool', 'got it', 'gracias', 'that is all', 'thats all', 'dhanyavad', 'shukriya'],
  chips: DEFAULT_CHIPS,
};
A.F2 = {
  text: 'This chat answers questions about US tax filings for LLCs owned from outside the US.',
  keywords: ['bitcoin', 'share price', 'stock price', 'weather', 'poem', 'joke', 'song', 'recipe', 'movie', 'cricket', 'football'],
  chips: DEFAULT_CHIPS,
};
A.CLARIFY = {
  text: 'Which of these do you mean?',
};
A.F1 = {
  text: "We don't have a ready answer for that. Message us on WhatsApp and a person will reply within two working days.",
  cta: [askWa, mail],
  chips: [{ label: 'What do I need?', go: 'FLOW' }, { label: 'Prices', go: 'PRICE' }],
};

/* Common misspellings, single words, mapped before matching */
const TYPOS: Record<string, string> = {
  '5427': '5472', '5742': '5472', '5274': '5472', '4572': '5472', '5472s': '5472',
  fourm: 'form', fom: 'form', frm: 'form', formm: 'form',
  pirce: 'price', prise: 'price', prize: 'price', pricng: 'pricing', cots: 'cost', cst: 'cost', charges: 'charge',
  deadine: 'deadline', dedline: 'deadline', deadlin: 'deadline', duedate: 'due', lastdate: 'deadline',
  penality: 'penalty', penalti: 'penalty', panalty: 'penalty', penelty: 'penalty',
  extention: 'extension', extenstion: 'extension', extnsion: 'extension',
  partnrship: 'partnership', parntership: 'partnership', partnersip: 'partnership',
  documnets: 'documents', docments: 'documents', documets: 'documents', doucments: 'documents',
  incom: 'income', imcome: 'income', revenu: 'revenue', revnue: 'revenue',
  wats: 'whatsapp', watsapp: 'whatsapp', whatsap: 'whatsapp', whtsapp: 'whatsapp', whatapp: 'whatsapp', wa: 'whatsapp',
  nonresident: 'nonresident', nri: 'nonresident',
  heyy: 'hey', heyyy: 'hey', hiii: 'hi',
  pls: 'please', plz: 'please', u: 'you', ur: 'your', r: 'are', wat: 'what', wht: 'what',
  requird: 'required', requred: 'required', mandatary: 'mandatory', neccessary: 'necessary',
  llcs: 'llc', lcc: 'llc', llp: 'llc', refnd: 'refund', paymnt: 'payment', paymet: 'payment',
  discont: 'discount', dicount: 'discount', exchage: 'exchange', exhange: 'exchange',
  safty: 'safe', secuirty: 'security', securty: 'security', recieve: 'receive', recieved: 'received',
};

export const chatData = {
  title: 'Your LLC Partner',
  disclosure: 'Answers by Gautham',
  // Gautham's photo: put a square photo (at least 128 px) at public/chat/gautham-128.jpg, then set this.
  avatarSrc: '/chat/gautham-128.jpg',
  welcome: 'Hi. These are ready-made answers from our team. Pick a topic or type your question. For a person, use WhatsApp or email below.',
  inputPlaceholder: 'Type your question',
  nudge: 'Not sure which filing you need?',
  nudgeAnswer: 'FLOW',
  nudgePaths: ['/pricing/', '/services/'],
  nudgeDelayMs: 20000,
  priceAnswer: 'PRICE',
  priceWords: '\\b(price|pricing|cost|how much(?! time)|fee|charge|kitna|quote|cheap|expensive|afford)',
  waLink: waLink('Hi, I have a question about my LLC filing.'),
  email: EMAIL,
  welcomeChips: [
    { label: 'What do I need?', go: 'FLOW' },
    { label: 'Do I need to file?', go: 'NEED' },
    { label: 'Prices', go: 'PRICE' },
    { label: 'Form 5472 filing', go: 'F5472' },
    { label: 'Who we are', go: 'WHO' },
    { label: 'Talk to a person', go: 'HUMAN' },
  ],
  defaultChips: DEFAULT_CHIPS,
  typos: TYPOS,
  answers: A,
};
