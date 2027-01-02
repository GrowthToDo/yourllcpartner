import { S } from './sources';
import { OFFER_ON } from '../config';

export interface Service {
  slug: string; name: string; title: string; description: string; h1: string; summary: string; intro: string;
  price: string; offer?: string; flat?: boolean; suffix?: string; priceNote: string; cardNote?: string;
  /** Message typed into WhatsApp when the reader taps the button. */
  waText: string;
  /** Replaces the default preparer line in the trust list on the service page. */
  preparerLine?: string;
  /** The reader gets the fax transmission report (Form 5472 and Form 7004 only). */
  faxProof?: boolean;
  /** Date and refund promise, shown in the price card. Same terms as the Pricing page. */
  promise?: string;
  steps: [string, string][]; needs: string[];
  forWho: string[]; included: string[]; notFor: string[];
  /** Explainer sections: heading, then paragraphs (our own HTML, may hold links). */
  guide?: [string, string[]][];
  /** Show the India, Canada and UK box. */
  countries?: boolean;
  factsTitle?: string;
  facts: [string, string][]; faq: [string, string][]; sources: [string, string][];
  related: [string, string][];
  /** Date the sources were last checked for this page, if later than the site-wide CHECKED. */
  checked?: string;
}

/** Slugs on pause: hidden from Pricing, Services, Footer and the service pages. Owner decision 2026-12-21:
 *  we do not price or sell the 1040-NR until the preparer's agreement is settled. To resume, empty this list
 *  and delete the redirect in netlify.toml. */
const PAUSED = ['1040-nr-filing'];
const allServices: Service[] = [
  {
    slug: 'form-5472-filing', checked: '14 December 2026', name: 'Form 5472 filing',
    title: 'Form 5472 Filing Service for Non-Resident LLC Owners',
    description: 'Form 5472 and pro forma 1120 for a foreign-owned single-member US LLC. We prepare it, you approve it, we fax it and send you the transmission report.',
    h1: 'Form 5472 filing service for non-US LLC owners',
    summary: 'Form 5472 and pro forma 1120 for a single-member LLC owned from outside the US.',
    intro: 'No sales in 2026? Your LLC may still have to file. Do not want to fill Form 5472 alone? We prepare it, you check it, we fax it. For non-US owners of a single-member US LLC.',
    price: '$249', offer: '$149', flat: true, priceNote: 'Fixed, when your only dealings with the LLC are money in and money out. Loans, payments with your family or other companies you own, or imports start the price at $349. We tell you the final price in writing before you agree.',
    cardNote: 'From $349 with loans, payments with family or other companies you own, or imports.',
    promise: 'Send complete documents by 1 April 2027 and we file by 15 April 2027, or we refund our fee. The refund does not cover any IRS penalty.',
    waText: 'Hi Gautham, I own a US LLC and need my 2026 Form 5472 filed.',
    faxProof: true,
    steps: [
      ['Message us', 'Tell us about your LLC on WhatsApp or by email. Gautham replies within two working days and says whether your case fits.'],
      ['Send your statements', 'Once we agree the work, send the LLC’s 2026 bank statements. We tell you how to send them safely. No money in or out in 2026? Confirm “no activity” in writing instead.'],
      ['We prepare, you check', 'We find the reportable items and prepare Form 5472 and the pro forma 1120. You check and approve them.'],
      ['We fax, you get proof', 'We fax the forms to the IRS and send you the fax transmission report.'],
    ],
    needs: [
      'Your LLC’s name, US address and EIN',
      'The state and date your LLC was formed',
      'Your name, home address and country',
      'The LLC’s bank statements for 2026, or your written “no activity” confirmation if no money moved in or out',
      'Any loans, or payments between the LLC and other companies you own',
    ],
    forWho: ['You alone own a US LLC and live outside the US.', 'The LLC is not taxed as a corporation.', 'You need the 2026 filing.'],
    included: ['Pro forma Form 1120 and Form 5472', 'A check of your bank statements for reportable items, when the LLC had transactions', 'Your review and approval before anything is sent', 'Fax to the IRS and the transmission report', 'A reminder for next year'],
    notFor: ['Earlier years that were due and not filed', 'IRS letters or penalty notices', 'An LLC with a US office or US staff', 'Income tax advice'],
    guide: [
      ['What is Form 5472?', [
        'Form 5472 is an IRS information return. A US LLC that is wholly owned by one non-US person, and is not taxed as a corporation, files it with a <a href="/resources/pro-forma-1120/">pro forma Form 1120</a>. Together they report the dealings between the LLC and its owner or other related parties.',
        'It reports transactions, not profit. An LLC that made no money can still have something to report.',
      ]],
      ['Who must file, even with zero sales', [
        'Your LLC files Form 5472 for a year in which it had a reportable transaction with you or another related party.',
        'The IRS counts amounts paid or received to form, fund or close the LLC, including money you put in and money you take out. So if you paid the formation fees or put money into the LLC in 2026, it may have to file, even with no sales.',
        'Not sure? Answer seven questions in our free <a href="/tools/do-i-need-to-file/">filing check</a>.',
      ]],
      ['What counts as a reportable transaction', [
        'Money you put into the LLC or take out of it. Loans between you and the LLC, and interest on them. Payments between the LLC and another company you own. Amounts paid to form or close the LLC. See <a href="/resources/form-5472-reportable-transactions/">examples of reportable transactions</a>.',
        'Our free <a href="/tools/form-5472-reportable-transactions/">reportable transactions checker</a> sorts your own items. When you use our service, we check your bank statements and find them for you. An LLC with no money in or out in 2026 skips this step.',
      ]],
    ],
    countries: true,
    factsTitle: 'Due date, penalty and how it is sent',
    facts: [
      ['Due date', '15 April 2027 for calendar tax year 2026. The LLC uses its owner’s US tax year if the owner has one.'],
      ['Penalty', 'The IRS can charge $25,000 when Form 5472 is not filed when due and in the way the IRS prescribes. <a href="/resources/form-5472-penalty/">Read the penalty guide</a>.'],
      ['How it is sent', 'By fax or mail. A foreign-owned single-member LLC cannot e-file it.'],
      ['More time', 'Form 7004, sent by 15 April 2027, generally gives 6 more months to file.'],
    ],
    faq: [
      ['Who replies, and how fast?', 'Gautham. He replies within two working days, on WhatsApp or by email.'],
      ['Can I file Form 5472 myself?', 'Yes. Our free tools help you check what may be reportable. Use us if you want your statements checked, and the filing prepared and sent for you.'],
      ['Why not use software?', 'You can, if you are sure what is reportable. With us, a person also checks your bank statements for reportable items, for every LLC that had transactions.'],
      ['The forms look short. Why pay?', 'The work is finding what to report. We check your bank statements for reportable items, you review the forms, we fax them and you get the transmission report.'],
      ['Do you check my bank statements?', 'Yes, for every Form 5472 client whose LLC had transactions. If the LLC had no money in or out in 2026, including owner contributions or loans, it skips this step. You confirm “no activity” in writing when you start.'],
      ['What is your date promise?', 'Send complete documents by 1 April 2027 and we file by the IRS due date, 15 April 2027. Send them earlier and we file earlier. If we miss that date, we refund our fee. The refund does not cover any IRS penalty.'],
      ['I had no income. Do I still need to file?', 'You may. Form 5472 reports dealings between you and your LLC, whether or not the LLC made a profit. Money you paid to form or fund the LLC can be reportable.'],
      ['I formed my LLC in 2026. Is there a 2026 filing?', 'There may be. Money you paid to form or fund the LLC in 2026 can be reportable, so a new LLC can have a filing for its first year. Our free filing check helps you see.'],
      ['Can Form 5472 be e-filed?', 'Not for an LLC like yours. The IRS says a foreign-owned single-member LLC cannot file Form 5472 electronically. It goes by fax or mail.'],
      ['What moves the price to $349?', 'Loans between you and the LLC, payments between the LLC and your family or other companies you own, or imports. We tell you the final price in writing before you agree.'],
      ['What is a pro forma 1120?', 'A mostly blank Form 1120 that carries Form 5472. The IRS asks for the LLC’s name and address and items B and E on page one.'],
      ['How do I know the IRS received it?', 'You get the fax transmission report, with the date and number it went to. It shows the fax went through. It is not an IRS acceptance.'],
    ],
    sources: [S.i5472, S.i1120, S.i7004],
    related: [
      ['Formed your LLC in 2026? What you file first', '/resources/first-year-us-llc-filing/'],
      ['Five questions to ask before you hire a preparer', '/resources/hire-us-llc-tax-preparer/'],
      ['Best Form 5472 filing service? 13 compared', '/resources/form-5472-filing-options/'],
      ['What does Form 5472 filing cost?', '/resources/form-5472-filing-cost/'],
      ['Not ready by 15 April? Ask for an extension', '/services/form-7004-extension/'],
      ['Do you also need a personal US return?', '/resources/form-1040-nr-llc-owner/'],
      ['On a doola plan? Who else can file', '/alternatives/doola/'],
      ['Can TurboTax or TaxAct file Form 5472?', '/compare/form-5472-software/'],
      ['More than one owner? See Form 1065', '/services/form-1065-filing/'],
    ],
  },
  {
    slug: 'form-7004-extension', checked: '14 December 2026', name: 'Form 5472 extension (Form 7004)',
    title: 'Form 7004 Extension for Non-US LLC Owners | Your LLC Partner',
    description: 'Not ready by 15 April? We send Form 7004 to extend the time to file your LLC’s Form 5472, generally by 6 months. With our Form 5472 filing.',
    h1: 'Form 5472 extension (Form 7004)',
    summary: 'More time to file Form 5472 with pro forma 1120, sent with Form 7004. With our Form 5472 filing.',
    intro: 'Not ready by 15 April? Ask for more time first. Form 7004 gives your LLC more time to file Form 5472 and the pro forma 1120, generally 6 months. It has to be sent by 15 April 2027. We send it as part of our Form 5472 filing.',
    price: '$49', offer: '$19', flat: true, priceNote: 'Only with our Form 5472 filing. We do not file extensions on their own.',
    waText: 'Hi Gautham, I need an extension (Form 7004) for my LLC’s Form 5472.',
    faxProof: true,
    steps: [
      ['Message us before 15 April', 'Tell us your LLC is not ready. Gautham replies within two working days.'],
      ['Send three details', 'Your LLC’s name, US address and EIN.'],
      ['We send Form 7004', 'We prepare it and fax it to the IRS by the due date.'],
      ['You get proof', 'You get the fax transmission report. Then we prepare your Form 5472 in the extra time.'],
    ],
    needs: ['Your LLC’s name, US address and EIN', 'Your name and home address', 'Your go-ahead for our Form 5472 filing'],
    forWho: ['Your 2026 statements or records will not be ready by 15 April 2027.', 'You want us to prepare your Form 5472 filing as well.'],
    included: ['Form 7004 prepared for your LLC', 'Faxed to the IRS before the due date', 'The fax transmission report'],
    notFor: ['An extension on its own, without our Form 5472 filing', 'Extending your personal Form 1040-NR, which uses a different form (4868)', 'Extending time to pay tax', 'A deadline that has already passed'],
    factsTitle: 'Dates and rules',
    facts: [
      ['When to send it', 'By the original due date of the return: 15 April 2027 for a calendar-year 2026 Form 5472.'],
      ['Extra time', 'Generally 6 months to file.'],
      ['Confirmation', 'The IRS no longer sends an approval. It writes only if it refuses the extension.'],
      ['How it is sent', 'A foreign-owned single-member LLC faxes or mails it to the fax number or address in the Form 5472 instructions.'],
      ['Signature', 'No signature is required on Form 7004.'],
    ],
    faq: [
      ['Does an extension give me more time to pay?', 'No. Form 7004 extends the time to file, not the time to pay any tax due.'],
      ['Will the IRS confirm my extension?', 'No. The IRS writes only if it refuses an extension. Your proof is the fax transmission report we send you.'],
      ['Can I buy only the extension?', 'No. We send extensions only for LLCs whose Form 5472 we are preparing.'],
      ['Who replies, and how fast?', 'Gautham. He replies within two working days, on WhatsApp or by email.'],
    ],
    sources: [S.i7004, S.i5472],
    related: [['See our Form 5472 filing', '/services/form-5472-filing/'], ['Form 7004 line by line, and the Form 5472 deadline', '/resources/form-5472-deadline-extension/']],
  },
  {
    slug: 'form-1065-filing', name: 'Form 1065 for multi-member LLCs',
    title: 'Form 1065 for LLCs with Non-US Partners | Your LLC Partner',
    description: 'Form 1065 and Schedules K-1 for a multi-member US LLC with owners outside the US. From $499, due 15 March 2027. You approve it before we send it.',
    h1: 'Form 1065 for US LLCs with non-US partners',
    summary: 'Partnership return and K-1s for simple multi-member LLCs.',
    intro: 'An LLC with two or more owners usually files a partnership return. We take on simple cases and tell you early if yours is not one.',
    price: '$499', priceNote: 'We confirm that your case fits and give you the final price in writing.',
    preparerLine: 'Prepared and reviewed by our team. You approve before we file.',
    promise: 'Send complete documents by 1 March 2027 and we file by 15 March 2027, or we refund our fee. The refund does not cover IRS penalties.',
    waText: 'Hi Gautham, my US LLC has more than one owner. Can you file our Form 1065?',
    steps: [
      ['Message us', 'Tell us about your LLC and its partners. Gautham replies within two working days.'],
      ['We check your case', 'We confirm that it is simple enough for us, and give you the price in writing.'],
      ['Send your statements', 'Once we agree the work, send the LLC’s 2026 bank statements.'],
      ['We prepare, you approve', 'Our team prepares Form 1065 and a K-1 for each partner. You approve before we file.'],
    ],
    needs: ['Your LLC’s name, US address and EIN', 'Each partner’s name, home address and share', 'The LLC’s bank statements for 2026'],
    forWho: ['A multi-member LLC taxed as a partnership.', 'If the LLC has US business income and foreign partners, we can also prepare Forms 8804 and 8805, once we confirm that your case fits.'],
    included: ['Form 1065 and a Schedule K-1 for each partner', 'Forms 8804 and 8805, if your LLC needs them and your case fits', 'Prepared by our team', 'Your review before filing'],
    notFor: ['A partner’s own US return (Form 1040-NR)', 'Withholding on other US-source income that is not business income', 'Treaty positions', 'Earlier years that were not filed'],
    guide: [
      ['Does your LLC file Form 1065?', [
        'A US LLC with two or more owners is taxed as a partnership, unless it chose another treatment. It files Form 1065 and gives each partner a Schedule K-1. Read the <a href="/resources/form-1065-foreign-partners/">Form 1065 guide for LLCs with foreign partners</a>.',
        'The IRS instructions say every domestic partnership must file “unless it neither receives income nor incurs any expenditures treated as deductions or credits for federal income tax purposes.” Both conditions must hold. So an LLC with no sales can still have to file.',
      ]],
      ['When a partner has no SSN or ITIN', [
        'Common for owners outside the US. The IRS instructions tell the LLC to let foreign partners know that they need a US number. Certain people who cannot get an SSN can apply for an ITIN on Form W-7. If a partner is not required to have a number and the return is e-filed, the IRS says to enter zeros. See <a href="/resources/form-1065-line-by-line-foreign-partners/#what-if-a-partner-has-no-ssn-or-itin">what to enter in the K-1</a>.',
        'Start this early. Tell us about it in your first message.',
      ]],
      ['Did a second owner join, or leave, in 2026?', [
        'A change between one owner and two changes which forms the LLC files. Tell us the date it happened before you ask for a price.',
      ]],
    ],
    facts: [
      ['Due date', '15 March 2027 for calendar tax year 2026.'],
      ['Our date promise', 'Send complete documents by 1 March 2027 and we file by the IRS due date, 15 March 2027. Send them earlier and we file earlier. If we miss that date, we refund our fee. The refund does not cover IRS penalties.'],
      ['If documents arrive late', 'If your documents arrive after 1 March, we file Form 7004 by 15 March 2027. It extends the time to file the 1065 and to send K-1s to partners, generally to 15 September 2027. It does not extend time to pay tax. The refund promise does not apply to late documents.'],
      ['Late filing', 'For returns due in 2027, $260 for each partner for each month or part of a month, up to 12 months.'],
    ],
    faq: [
      ['Who prepares Form 1065?', 'Our team prepares it. You talk to Gautham.'],
      ['Why do you check my income first?', 'If the LLC has US business income and a foreign partner, it may have to pay tax for that partner and file Forms 8804 and 8805. We need to know before we confirm that your case fits.'],
      ['Do Forms 8804 and 8805 cost extra?', 'No. If your LLC needs them and your case fits, they are part of the Form 1065 price. The tax itself is paid by the LLC. We confirm the exact price before you pay.'],
      ['Do you also file each partner’s own US return?', 'No. A foreign partner may need their own Form 1040-NR. A US CPA or EA can prepare it.'],
      ['Who replies, and how fast?', 'Gautham. He replies within two working days, on WhatsApp or by email.'],
    ],
    sources: [S.i1065, S.i7004, S.reg6031, S.rp2532],
    related: [['What does Form 1065 filing cost?', '/blog/form-1065-filing-cost/'], ['Only one owner? See Form 5472 filing', '/services/form-5472-filing/'], ['What changed on the 2026 Form 1065', '/resources/form-1065-2026-changes/'], ['Form 1065 line by line', '/resources/form-1065-line-by-line-foreign-partners/'], ['Form 1065 filing services compared', '/resources/multi-member-llc-tax-filing-services/']],
  },
  {
    slug: '1040-nr-filing', name: 'Form 1040-NR for owners',
    title: 'Form 1040-NR for Non-Resident LLC Owners | Your LLC Partner',
    description: 'Form 1040-NR for non-resident LLC owners with simple cases. We tell you if you need a CPA or EA instead.',
    h1: 'Form 1040-NR for non-resident LLC owners',
    summary: 'The personal US return, for owners whose case is simple.',
    intro: 'Some LLC owners must also file a personal US return. We check whether you do, and whether your case is one we can take.',
    price: '$349', offer: '$249', priceNote: 'We confirm that your case fits and give you the final price in writing.',
    waText: 'Hi Gautham, I own a US LLC. Do I need to file a Form 1040-NR?',
    steps: [
      ['Message us', 'Tell us about your LLC and your US income. Gautham replies within two working days.'],
      ['We check if you need to file', 'And whether your case is simple enough for us. You get the price in writing.'],
      ['Send your documents', 'We tell you what we need for your case.'],
      ['We prepare, you approve', 'Your preparer prepares and signs Form 1040-NR. You approve before we file.'],
    ],
    needs: ['Your name, home address and country', 'Your US tax number (SSN or ITIN), if you have one', 'Your US income for 2026 and any US tax withheld'],
    forWho: ['You are a non-resident with a simple US filing and no treaty position.'],
    included: ['A check of whether you need to file', 'Form 1040-NR prepared and signed by your preparer', 'Your review before filing'],
    notFor: ['Treaty-based positions (Form 8833)', 'Questions of whether your income is effectively connected, which need tax advice', 'Representation before the IRS'],
    facts: [
      ['Due date', 'For tax year 2026: 15 April 2027 if you had wages subject to US withholding or have a US office or place of business, otherwise 15 June 2027.'],
      ['More time', 'Form 1040-NR is extended with Form 4868, not Form 7004.'],
    ],
    faq: [
      ['Does every LLC owner need a 1040-NR?', 'No. It depends on your US-source income and whether you are engaged in a US trade or business. That is what we check first.'],
      ['Who replies, and how fast?', 'Gautham. He replies within two working days, on WhatsApp or by email.'],
    ],
    sources: [S.nra, S.i1040nr],
    related: [['Your LLC’s own filing: see Form 5472', '/services/form-5472-filing/']],
  },
];

export const services: Service[] = allServices.filter((s) => !PAUSED.includes(s.slug));

/** One price sentence for boxes and tool results, for example "$149 for the first 27 LLCs, then $249. From $349 with loans, ...". */
export const priceLine = (slug: string): string => {
  const s = services.find((x) => x.slug === slug);
  if (!s) return '';
  const main = OFFER_ON && s.offer ? `${s.offer} for the first 27 LLCs, then ${s.price}.` : `${s.flat ? '' : 'From '}${s.price}.`;
  return s.cardNote ? `${main} ${s.cardNote}` : main;
};
