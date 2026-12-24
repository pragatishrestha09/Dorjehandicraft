import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FALLBACK_PRODUCTS, normalizeImagePath } from '../data/sculptures';
import EnquiryForm from '../components/EnquiryForm';

export default function Product() {
  const { slug } = useParams();
  const fallbackMatch = FALLBACK_PRODUCTS.find(
    (p) => p.slug === slug || String(p.id) === slug
  ) || null;
  const [product, setProduct] = useState(fallbackMatch);
  const [loading, setLoading] = useState(!fallbackMatch);

  useEffect(() => {
    let ignore = false;

    fetch(`/api/products/slug/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!ignore && payload?.success && payload.data) {
          setProduct(payload.data);
        }
      })
      .catch(() => {
        // Fallback already populated from local catalog
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [slug]);

  if (!product && loading) {
    return (
      <main className="product-page">
        <div className="wrap">
          <p className="product-loading">Loading sculpture details...</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="product-page">
        <div className="wrap product-not-found">
          <h1>Sculpture Not Found</h1>
          <p>The sculpture you are looking for could not be found.</p>
          <Link to="/sculptures" className="btn-outline">
            Back to Sculptures
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="product-page">
      <div className="wrap">
        <Link to="/sculptures" className="back-link">
          &larr; Back to Collection
        </Link>

        <div className="product-detail-grid">
          <div className="product-detail-media">
            <img
              src={normalizeImagePath(product.image)}
              alt={`${product.name} Sculpture`}
            />
          </div>

          <div className="product-detail-info">
            <span className="product-category">{product.category}</span>
            <h1>{product.name}</h1>
            <div className="product-detail-price">
              NPR {Number(product.price).toLocaleString()}
            </div>
            <p className="product-detail-desc">{product.description}</p>

            {(product.dimensions || product.material || product.weight) && (
              <dl className="product-specs">
                {product.dimensions && (
                  <>
                    <dt>Dimensions</dt>
                    <dd>{product.dimensions}</dd>
                  </>
                )}
                {product.material && (
                  <>
                    <dt>Material</dt>
                    <dd>{product.material}</dd>
                  </>
                )}
                {product.weight && (
                  <>
                    <dt>Weight</dt>
                    <dd>{product.weight}</dd>
                  </>
                )}
              </dl>
            )}

            <div className="product-enquiry-box">
              <h2>Inquire About This Piece</h2>
              <EnquiryForm productId={product.id} productName={product.name} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
