// Adds the page address to WhatsApp and email messages at the moment of the click, for example
// "(Page: /us-llc-tax/india/)". The visitor sees it before sending and can delete it. Nothing is stored
// and nothing is sent by this script. It lets us see which page an enquiry came from without cookies.
const TAG = '(Page: ';

export function withPage(href: string, path = location.pathname): string {
  const wa = href.startsWith('https://wa.me/');
  if (!wa && !href.startsWith('mailto:')) return href;
  const [base, query = ''] = href.split('?');
  const key = wa ? 'text' : 'body';
  const params = new URLSearchParams(query);
  const text = params.get(key) ?? '';
  if (text.includes(TAG)) return href;
  params.set(key, `${text || 'Hi Gautham, I have a question about my US LLC.'}\n\n${TAG}${path})`);
  if (!wa && !params.has('subject')) params.set('subject', 'Question about my US LLC filing');
  // URLSearchParams writes spaces as "+", which mail apps show as a plus sign.
  return `${base}?${params.toString().replace(/\+/g, '%20')}`;
}

const tag = (e: Event) => {
  const a = (e.target as Element | null)?.closest?.('a');
  const href = a?.getAttribute('href');
  if (a && href) {
    const next = withPage(href);
    if (next !== href) a.setAttribute('href', next);
  }
};
// Capture phase: runs before the browser follows the link. auxclick covers the middle button.
document.addEventListener('click', tag, true);
document.addEventListener('auxclick', tag, true);
