// Share image (WhatsApp, LinkedIn, X previews) by section. Images: qa/share-images.cjs.
// A guide with its own `image` in the frontmatter keeps it.
const IMG = (n: string) => `/images/share/${n}.png`;
const COUNTRIES = ['india', 'canada', 'uk', 'spain', 'uae'];

export const shareImage = (path: string): string => {
  const p = path.split('/').filter(Boolean);
  if (p[0] === 'us-llc-tax' && COUNTRIES.includes(p[1])) return IMG(p[1]);
  if (path.startsWith('/services/form-5472-filing')) return IMG('form-5472');
  if (path.startsWith('/services/form-1065-filing')) return IMG('form-1065');
  if (p[0] === 'pricing') return IMG('pricing');
  if (p[0] === 'tools') return IMG('tools');
  if (['resources', 'best', 'compare', 'alternatives', 'blog'].includes(p[0])) return IMG('guides');
  return IMG('default');
};
