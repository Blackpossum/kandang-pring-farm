import {
  PRODUCT_CATEGORIES,
  ProductCategory,
  type ProductDto,
} from '@kandang-pring/shared';
import ayamKubHidup from '../assets/photos/ayam-kub-hidup.webp';
import ayamPotongBersih from '../assets/photos/ayam-potong-bersih.webp';
import docKub from '../assets/photos/doc-kub.webp';
import indukanKubPaket from '../assets/photos/indukan-kub-paket.webp';
import kandangPembesaran from '../assets/photos/kandang-pembesaran.webp';
import programmerKandang from '../assets/photos/programmer-kandang.webp';
import telurKampung from '../assets/photos/telur-kampung.webp';
import telurTetasFertil from '../assets/photos/telur-tetas-fertil.webp';

/** The Stitch photo and the one-line description under a product's name. */
export type ProductMedia = { photo: string; alt: string; blurb: string };

const CARCASS: ProductMedia = {
  photo: ayamPotongBersih,
  alt: 'Karkas ayam KUB di atas daun pisang',
  blurb: 'Karkas segar siap olah',
};
const EGG: ProductMedia = {
  photo: telurKampung,
  alt: 'Telur ayam KUB dalam keranjang bambu',
  blurb: 'Telur konsumsi, beli per butir',
};
const BREEDER_SET: ProductMedia = {
  photo: indukanKubPaket,
  alt: 'Indukan ayam KUB di kandang bambu',
  blurb: '5 betina + 1 jantan',
};
const DOC: ProductMedia = {
  photo: docKub,
  alt: 'Anak ayam KUB dalam kotak kardus',
  blurb: 'Anak ayam umur sehari',
};

/**
 * Per product, by SKU, because the API has no image or description field
 * yet. A product added later without an entry gets its category's photo and
 * general description, never another product's ("5 betina + 1 jantan").
 */
const BY_SKU: Record<string, ProductMedia> = {
  'KUB-KARKAS': CARCASS,
  'KUB-TELUR-BUTIR': EGG,
  'KUB-TELUR-TRAY30': {
    photo: telurTetasFertil,
    alt: 'Satu tray telur ayam KUB',
    blurb: 'Satu tray isi 30 butir',
  },
  'KUB-INDUKAN-SET': BREEDER_SET,
  'KUB-INDUKAN-BETINA': {
    photo: ayamKubHidup,
    alt: 'Ayam KUB betina di kandang',
    blurb: 'Betina usia produktif',
  },
  'KUB-PEJANTAN': {
    photo: kandangPembesaran,
    alt: 'Ayam KUB di kandang pembesaran',
    blurb: 'Pejantan untuk indukan',
  },
  'KUB-DOC': DOC,
  // A joke by Erwin: the product itself is created through the admin API.
  'KUB-PROGRAMMER': {
    photo: programmerKandang,
    alt: 'Programmer Kandang Pring berkacamata dan berkemeja biru tua',
    blurb: 'Bisa ngoding, belum bisa bertelur',
  },
};

const BY_CATEGORY: Record<ProductCategory, ProductMedia> = {
  [ProductCategory.Carcass]: CARCASS,
  [ProductCategory.Egg]: EGG,
  [ProductCategory.BreederSet]: BREEDER_SET,
  [ProductCategory.Doc]: DOC,
};

export function productMedia(product: ProductDto): ProductMedia {
  const known = BY_SKU[product.sku];
  if (known) return known;
  const category = PRODUCT_CATEGORIES.find(({ id }) => id === product.category);
  return { ...BY_CATEGORY[product.category], blurb: category?.blurb ?? '' };
}
