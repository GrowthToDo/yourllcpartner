import { S } from './sources';

export interface Service {
  slug: string; name: string; title: string; description: string; h1: string; summary: string; intro: string;
  price: string; offer?: string; flat?: boolean; suffix?: string; priceNote: string;
  forWho: string[]; included: string[]; notFor: string[];
  facts: [string, string][]; faq: [string, string][]; sources: [string, string][];
}

export const services: Service[] = [
  {
    slug: 'form-5472-filing', name: 'Form 5472 filing',
    title: 'Form 5472 filing service for foreign-owned LLCs | Your LLC Partner',
    description: 'Form 5472 and pro forma 1120 filing for non-US owners of single-member US LLCs. $249, or $149 for the first 27 LLCs. You approve before we send.',
    h1: 'Form 5472 filing for your foreign-owned LLC',
    summary: 'Form 5472 and pro forma 1120 for a single-member LLC owned from outside the US.',
    intro: 'For non-US owners of a single-member US LLC. No US income? You may still need to file.',
    price: '$249', offer: '$149', flat: true, priceNote: 'Fixed, when your only dealings with the LLC are money in and money out. From $349 with loans, related companies or imports.',
    forWho: ['You alone own a US LLC and live outside the US.', 'The LLC is not taxed as a corporation.', 'You need the 2026 filing.'],
    included: ['Pro forma Form 1120 and Form 5472', 'A check of your bank statements for reportable items', 'Your review and approval before anything is sent', 'Fax to the IRS and the transmission report', 'A reminder for next year'],
    notFor: ['Earlier years that were due and not filed', 'IRS letters or penalty notices', 'An LLC with a US office or US staff', 'Income tax advice'],
    facts: [
      ['Due date', '15 April 2027 for calendar tax year 2026. The LLC uses its owner’s US tax year if the owner has one.'],
      ['Penalty', 'The IRS can charge $25,000 when Form 5472 is not filed when due.'],
      ['How it is sent', 'By fax or mail. A foreign-owned single-member LLC cannot e-file it.'],
    ],
    faq: [
      ['I had no income. Do I still need to file?', 'You may. Form 5472 reports dealings between you and your LLC, whether or not the LLC made a profit. Money you paid to form or fund the LLC can be reportable.'],
      ['What is a pro forma 1120?', 'A mostly blank Form 1120 that carries Form 5472. The IRS asks for the LLC’s name and address and items B and E on page one.'],
      ['How do I know the IRS received it?', 'You get the fax transmission report, with the date and number it went to. It shows the fax went through. It is not an IRS acceptance.'],
    ],
    sources: [S.i5472, S.i1120],
  },
  {
    slug: 'form-7004-extension', name: 'Form 7004 extension',
    title: 'Form 7004 extension for your US LLC | Your LLC Partner',
    description: 'Need more time for Form 5472 or Form 1065? We send Form 7004 before the deadline.',
    h1: 'Get more time with Form 7004',
    summary: 'An extension of time to file Form 5472 with pro forma 1120, or Form 1065.',
    intro: 'If your documents will be late, ask for more time before the deadline passes.',
    price: '$49', offer: '$19', flat: true, priceNote: 'As an add-on to our Form 5472 filing.',
    forWho: ['Your books or statements will not be ready in time.', 'Your LLC files Form 5472 with a pro forma 1120, or Form 1065.'],
    included: ['Form 7004 prepared for your LLC', 'Sent before the original due date', 'Proof of sending'],
    notFor: ['Extending your personal Form 1040-NR, which uses a different form (4868)', 'Extending time to pay tax', 'A deadline that has already passed'],
    facts: [
      ['When to send it', 'By the original due date of the return.'],
      ['Signature', 'No signature is required on Form 7004.'],
      ['For Form 5472', 'A foreign-owned single-member LLC sends it by fax or mail to the address in the Form 5472 instructions.'],
    ],
    faq: [['Does an extension give me more time to pay?', 'No. Form 7004 extends the time to file, not the time to pay any tax due.']],
    sources: [S.i7004, S.i5472],
  },
  {
    slug: 'llc-annual-report', name: 'State annual filing',
    title: 'Wyoming and Delaware LLC annual filings | Your LLC Partner',
    description: 'Wyoming annual report and Delaware LLC annual tax for non-US owners. Due dates and official fees explained.',
    h1: 'Wyoming annual report and Delaware annual tax',
    summary: 'The yearly state filing that keeps a Wyoming or Delaware LLC in good standing.',
    intro: 'Your state has its own yearly requirement, separate from the IRS.',
    price: '$99', flat: true, suffix: '+ state fee', priceNote: 'Our fee. State fees are paid to the state and are separate.',
    forWho: ['Your LLC is formed in Wyoming or Delaware.'],
    included: ['A check of your due date', 'The filing or payment on the state portal', 'A copy of the confirmation'],
    notFor: ['California and other states (ask us)', 'Registered agent service', 'Reinstating a dissolved LLC'],
    facts: [
      ['Wyoming fee', '$60 or 0.0002 of assets located and employed in Wyoming, whichever is greater.'],
      ['Wyoming due date', 'The first day of your LLC’s anniversary month.'],
      ['Delaware', 'A Delaware LLC files no annual report. It pays a $400 annual tax, due 1 June. Late payment costs $200 plus 1.5% interest a month.'],
    ],
    faq: [['Is this the same as Form 5472?', 'No. The state filing keeps your LLC registered. Form 5472 is a federal IRS form. You may need both.']],
    sources: [S.wy, S.de, S.decode],
  },
  {
    slug: 'form-1065-filing', name: 'Form 1065 for multi-member LLCs',
    title: 'Form 1065 filing for multi-member LLCs | Your LLC Partner',
    description: 'Form 1065 and Schedules K-1 for simple multi-member LLCs owned from outside the US.',
    h1: 'Form 1065 for LLCs with more than one owner',
    summary: 'Partnership return and K-1s for simple multi-member LLCs.',
    intro: 'An LLC with two or more owners usually files a partnership return. We take on simple cases and tell you early if yours is not one.',
    price: '$499', priceNote: 'We confirm that your case fits and give you the final price in writing.',
    forWho: ['A multi-member LLC taxed as a partnership.', 'No US-source or US business income that needs withholding for foreign partners.'],
    included: ['Form 1065 and a Schedule K-1 for each partner', 'Your review before filing'],
    notFor: ['Foreign-partner withholding (Forms 8804 and 8805)', 'Treaty positions', 'Earlier years that were not filed'],
    facts: [
      ['Due date', '15 March 2027 for calendar tax year 2026.'],
      ['Late filing', 'For returns due in 2027, $260 for each partner for each month or part of a month, up to 12 months.'],
    ],
    faq: [['Why do you check my income first?', 'Foreign partners with US business income can trigger withholding rules. Those cases need a CPA or EA.']],
    sources: [S.i1065, S.rp2532, S.i7004],
  },
  {
    slug: '1040-nr-filing', name: 'Form 1040-NR for owners',
    title: '1040-NR filing for non-resident LLC owners | Your LLC Partner',
    description: 'Form 1040-NR for non-resident LLC owners with simple cases. We tell you if you need a CPA or EA instead.',
    h1: 'Form 1040-NR for non-resident owners',
    summary: 'The personal US return, for owners whose case is simple.',
    intro: 'Some LLC owners must also file a personal US return. We check whether you do, and whether your case is one we can take.',
    price: '$349', offer: '$249', priceNote: 'We confirm that your case fits and give you the final price in writing.',
    forWho: ['You are a non-resident with a simple US filing and no treaty position.'],
    included: ['A check of whether you need to file', 'Form 1040-NR prepared and signed by your preparer', 'Your review before filing'],
    notFor: ['Treaty-based positions (Form 8833)', 'Questions of whether your income is effectively connected, which need tax advice', 'Representation before the IRS'],
    facts: [
      ['Due date', 'For tax year 2026: 15 April 2027 if you had wages subject to US withholding or have a US office or place of business, otherwise 15 June 2027.'],
      ['More time', 'Form 1040-NR is extended with Form 4868, not Form 7004.'],
    ],
    faq: [['Does every LLC owner need a 1040-NR?', 'No. It depends on your US-source income and whether you are engaged in a US trade or business. That is what we check first.']],
    sources: [S.i1040nr, S.nra],
  },
];
