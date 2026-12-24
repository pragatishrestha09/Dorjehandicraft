-- ============================================================
-- Dorjehandicraft — Seed Data
-- Run after schema.sql
-- ============================================================

USE dorjehandicraft;

-- ============================================================
-- Seed products (6 initial sculptures)
-- Images stored in public/images/ — replace with actual filenames
-- ============================================================
INSERT INTO products (name, slug, category, price, description, image, featured, active)
VALUES
  (
    'Green Tara',
    'green-tara',
    'Tara',
    85000.00,
    'A finely handcrafted representation of Green Tara, the female bodhisattva of compassion and active liberation. Cast in copper alloy using the lost-wax technique and fire-gilded with 24-karat gold. She is adorned with hand-set turquoise and coral, following the classical Newar iconographic proportions (tālamāna). Height: approximately 38 cm.',
    'images/green-tara.jpg',
    1,
    1
  ),
  (
    'Shakyamuni Buddha',
    'shakyamuni-buddha',
    'Buddha',
    95000.00,
    'Traditional Nepalese metal sculpture of Shakyamuni Buddha in the earth-touching gesture (bhūmisparśa mudrā). Crafted with meticulous attention to sacred form and fine ornamental detail. Cast in copper with repoussé and chased surface ornamentation. Height: approximately 45 cm.',
    'images/buddha.jpg',
    1,
    1
  ),
  (
    'Chenrezig',
    'chenrezig',
    'Deities',
    120000.00,
    'A detailed sacred sculpture of Chenrezig (Avalokiteśvara), the bodhisattva of compassion and loving-kindness. This four-armed form holds the wish-fulfilling jewel at the heart, a crystal-bead mala, and a lotus. Fire-gilded over a copper base with hand-inlaid precious stones. Height: approximately 50 cm.',
    'images/chenrezig.jpg',
    1,
    1
  ),
  (
    'White Tara',
    'white-tara',
    'Tara',
    90000.00,
    'A graceful handcrafted sculpture of White Tara, the goddess of long life, healing, and compassion. Seated in full lotus with seven eyes — the hallmark of her all-seeing compassion. Crafted in copper alloy with gold-plated surface finish and natural coral inlay. Height: approximately 40 cm.',
    'images/white-tara.jpg',
    0,
    1
  ),
  (
    'Manjushri',
    'manjushri',
    'Deities',
    110000.00,
    'Traditionally crafted sculpture of Manjushri, the bodhisattva of wisdom and learning, holding the flaming sword of wisdom and a lotus supporting the Prajnaparamita text. Intricate surface detailing inspired by classical Kathmandu Valley metalwork traditions. Height: approximately 42 cm.',
    'images/manjushri.jpg',
    0,
    1
  ),
  (
    'Vajrasattva',
    'vajrasattva',
    'Buddha',
    135000.00,
    'A refined sacred sculpture of Vajrasattva, the primordial Buddha of purification and spiritual practice. He holds the vajra (thunderbolt) at his heart and a bell at his hip. Gilded copper with fine repoussé detailing and precious stone inlay throughout the crown and ornaments. Height: approximately 48 cm.',
    'images/vajrasattva.jpg',
    0,
    1
  );

-- ============================================================
-- Note: Admin user seed is performed via the setup script:
--   node server/utils/createAdmin.js
-- This ensures passwords are properly hashed before storing.
-- ============================================================
