import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FALLBACK_PRODUCTS, normalizeImagePath } from '../data/sculptures';

const CATEGORIES = ['All', 'Buddha', 'Tara', 'Deities', 'Others'];

export default function Sculptures() {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    let ignore = false;
    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!ignore && payload?.success && Array.isArray(payload.data) && payload.data.length > 0) {
          setProducts(payload.data);
        }
      })
      .catch(() => {
        // Keep fallback catalog when backend/database is offline
      });
    return () => {
      ignore = true;
    };
  }, []);

  const filteredProducts =
    activeCategory === 'All'
      ? products
      : products.filter((item) => {
          const cat = (item.category || '').toLowerCase();
          if (activeCategory === 'Deities') {
            return cat === 'deities' || cat === 'deity';
          }
          if (activeCategory === 'Others') {
            return !['buddha', 'tara', 'deities', 'deity'].includes(cat);
          }
          return cat === activeCategory.toLowerCase();
        });

  return (
    <main>
      <section className="page-hero">
        <div className="page-hero-content">
          <div className="eyebrow">The Collection</div>
          <h1>Our Sculptures</h1>
          <p>
            Discover handcrafted sacred sculptures created by skilled artisans of
            the Kathmandu Valley, where centuries-old traditions continue
            through every piece.
          </p>
        </div>
      </section>

      <section className="collection">
        <div className="section-heading">
          <div className="eyebrow">Handcrafted in Nepal</div>
          <h2>Explore Our Collection</h2>
          <p>Each sculpture carries the artistry, devotion and heritage of Nepal.</p>
        </div>

        <div className="filters">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`filter-btn${activeCategory === category ? ' active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="products-grid">
          {filteredProducts.length === 0 ? (
            <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--parchment-dim)' }}>
              No sculptures found in this category.
            </p>
          ) : (
            filteredProducts.map((product) => (
              <div className="product-card" key={product.id || product.slug || product.name}>
                <div className="product-image">
                  <img
                    src={normalizeImagePath(product.image)}
                    alt={`${product.name} Sculpture`}
                    loading="lazy"
                  />
                </div>
                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="product-bottom">
                    <span className="price">
                      NPR {Number(product.price).toLocaleString()}
                    </span>
                    <Link
                      to={`/product/${product.slug || product.id}`}
                      className="view-btn"
                    >
                      VIEW PIECE
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="cta">
        <h2>Looking for Something Particular?</h2>
        <p>
          We also create custom sculptures according to traditional designs,
          proportions and requirements.
        </p>
        <Link to="/#contact" className="cta-btn">
          INQUIRE ABOUT A PIECE
        </Link>
      </section>
    </main>
  );
}
