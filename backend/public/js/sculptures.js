document.addEventListener('DOMContentLoaded', () => {
  const productsGrid = document.getElementById('products-grid');
  const filterBtns   = document.querySelectorAll('.filter-btn');

  if (!productsGrid) return;

  // Render a single product card
  const renderCard = (product) => `
    <div class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name} Sculpture" loading="lazy">
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p>${product.description.substring(0, 100)}...</p>
        <div class="product-bottom">
          <span class="price">NPR ${Number(product.price).toLocaleString()}</span>
          <a href="product.html?slug=${product.slug}" class="view-btn">VIEW PIECE</a>
        </div>
      </div>
    </div>
  `;

  // Fetch products from API
  const fetchProducts = async (category = 'All') => {
    productsGrid.innerHTML = '<div class="no-products">Loading sculptures... <span class="spinner"></span></div>';
    
    try {
      const url = category === 'All' ? '/api/products' : `/api/products?category=${encodeURIComponent(category)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!data.success) throw new Error('Failed to load products');

      if (data.data.length === 0) {
        productsGrid.innerHTML = '<div class="no-products">No sculptures found in this category.</div>';
        return;
      }

      productsGrid.innerHTML = data.data.map(renderCard).join('');
    } catch (err) {
      console.error(err);
      productsGrid.innerHTML = '<div class="no-products" style="color:var(--maroon)">Failed to load products. Please try again later.</div>';
    }
  };

  // Setup filters
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Update active state
      filterBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      
      const category = e.target.getAttribute('data-category') || e.target.innerText.trim();
      fetchProducts(category);
    });
  });

  // Initial load
  fetchProducts('All');
});
