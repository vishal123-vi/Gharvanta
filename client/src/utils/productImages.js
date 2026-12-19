import bannerImg from '../assets/gharwanta-banner.jpg';
import jarChilli from '../assets/jar-chilli.jpg';
import jarLemon from '../assets/jar-lemon.jpg';
import jarMango from '../assets/jar-mango.jpg';

const SLUG_IMAGE_MAP = {
  'kachche-aam-ka-desi-achar': jarMango,
  'banarasi-lal-mirch-bharwa-achar': jarChilli,
  'moong-urad-masala-papad': bannerImg,
  'desi-aalu-sabudana-papad': bannerImg,
  'shahi-ghar-ka-garam-masala': jarChilli,
  'desi-haldi-dhaniya-powder': jarLemon,
  'desi-ghee-besan-laddu': bannerImg,
  'gud-til-gond-laddu': bannerImg,
};

const CATEGORY_IMAGE_MAP = {
  achar: jarMango,
  papad: bannerImg,
  masale: jarChilli,
  mithai: bannerImg,
};

export function resolveProductImage(product) {
  if (product?.images?.[0]) return product.images[0];
  if (product?.slug && SLUG_IMAGE_MAP[product.slug]) {
    return SLUG_IMAGE_MAP[product.slug];
  }
  const catSlug = String(product?.category?.slug || product?.categorySlug || '').toLowerCase();
  return CATEGORY_IMAGE_MAP[catSlug] || jarMango;
}

export function resolveProductRating(slug) {
  if (!slug) return { score: '4.8', count: '5k+' };
  if (slug.includes('aam')) return { score: '4.8', count: '12k+' };
  if (slug.includes('mirch') || slug.includes('masala')) return { score: '4.7', count: '7k+' };
  if (slug.includes('papad')) return { score: '4.8', count: '10k+' };
  return { score: '4.9', count: '8k+' };
}
