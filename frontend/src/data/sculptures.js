export const FALLBACK_PRODUCTS = [
  {
    id: 1,
    slug: 'green-tara',
    name: 'Green Tara',
    category: 'Tara',
    price: 85000,
    image: '/images/green-tara.jpg',
    dimensions: '14 inches (35 cm)',
    material: 'Hand-cast copper, 24k fire-gilded gold',
    description:
      'A finely handcrafted representation of Green Tara, symbolizing compassion, protection and liberation.',
  },
  {
    id: 2,
    slug: 'shakyamuni-buddha',
    name: 'Shakyamuni Buddha',
    category: 'Buddha',
    price: 95000,
    image: '/images/buddha.jpg',
    dimensions: '16 inches (40 cm)',
    material: 'Lost-wax bronze, antique patina',
    description:
      'Traditional Nepalese metal sculpture crafted with attention to sacred form and fine ornamental detail.',
  },
  {
    id: 3,
    slug: 'chenrezig',
    name: 'Chenrezig',
    category: 'Deities',
    price: 120000,
    image: '/images/chenrezig.jpg',
    dimensions: '18 inches (45 cm)',
    material: 'Repoussé copper, semi-precious stones',
    description:
      'A detailed sacred sculpture representing compassion and loving kindness.',
  },
  {
    id: 4,
    slug: 'white-tara',
    name: 'White Tara',
    category: 'Tara',
    price: 90000,
    image: '/images/white-tara.jpg',
    dimensions: '14 inches (35 cm)',
    material: 'Hand-cast copper, silver & gold finish',
    description:
      'A graceful handcrafted sculpture inspired by traditional Himalayan sacred art.',
  },
  {
    id: 5,
    slug: 'manjushri',
    name: 'Manjushri',
    category: 'Deities',
    price: 110000,
    image: '/images/manjushri.jpg',
    dimensions: '15 inches (38 cm)',
    material: 'Lost-wax copper, 24k fire-gilded gold',
    description:
      'Traditionally crafted with intricate detailing inspired by Kathmandu Valley metalwork.',
  },
  {
    id: 6,
    slug: 'vajrasattva',
    name: 'Vajrasattva',
    category: 'Buddha',
    price: 135000,
    image: '/images/vajrasattva.jpg',
    dimensions: '17 inches (43 cm)',
    material: 'Hand-chased bronze, turquoise & coral inlay',
    description:
      'A refined sacred sculpture representing purification and spiritual practice.',
  },
];

export function normalizeImagePath(image) {
  if (!image) return '/images/buddha.jpg';
  if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('/')) {
    return image;
  }
  return `/${image}`;
}
