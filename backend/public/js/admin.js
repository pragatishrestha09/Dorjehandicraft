document.addEventListener('DOMContentLoaded', async () => {
  // Check auth immediately
  try {
    const res = await fetch('/api/admin/me');
    if (!res.ok) {
      window.location.href = '/admin/login.html';
      return;
    }
    const data = await res.json();
    document.getElementById('admin-username').innerText = data.admin.username;
  } catch (err) {
    window.location.href = '/admin/login.html';
    return;
  }

  // Logout
  document.getElementById('logout-btn').addEventListener('click', async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login.html';
  });

  // Tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.target).classList.add('active');
    });
  });

  // ==========================================================
  // PRODUCTS MANAGEMENT
  // ==========================================================
  
  const productForm = document.getElementById('product-form');
  const productsTable = document.getElementById('products-tbody');

  async function loadProducts() {
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      
      if (!data.success) throw new Error();

      productsTable.innerHTML = data.data.map(p => `
        <tr>
          <td><img src="/${p.image}" class="thumb" alt=""></td>
          <td>${p.name}<br><small style="color:var(--text-muted-dark)">${p.slug}</small></td>
          <td>${p.category}</td>
          <td>NPR ${Number(p.price).toLocaleString()}</td>
          <td>
            ${p.featured ? '<span class="badge badge-read">Featured</span>' : ''}
            ${!p.active ? '<span class="badge badge-archived">Archived</span>' : ''}
          </td>
          <td class="actions-cell">
            <button class="btn-outline edit-btn" data-id="${p.id}" style="padding:4px 8px">Edit</button>
            <button class="btn-danger delete-btn" data-id="${p.id}" style="padding:4px 8px">Delete</button>
          </td>
        </tr>
      `).join('');

      // Wire edit/delete buttons
      document.querySelectorAll('.delete-btn').forEach(b => {
        b.addEventListener('click', async (e) => {
          if (!confirm('Are you sure you want to archive this product?')) return;
          await fetch(`/api/admin/products/${e.target.dataset.id}`, { method: 'DELETE' });
          loadProducts();
        });
      });

      document.querySelectorAll('.edit-btn').forEach(b => {
        b.addEventListener('click', (e) => {
          const id = e.target.dataset.id;
          const p = data.data.find(x => x.id == id);
          if (p) {
            document.getElementById('product_id').value = p.id;
            document.getElementById('name').value = p.name;
            document.getElementById('price').value = p.price;
            document.getElementById('category').value = p.category;
            document.getElementById('description').value = p.description;
            document.getElementById('image').value = p.image;
            document.getElementById('featured').checked = p.featured === 1;
            
            document.getElementById('form-title').innerText = 'Edit Sculpture';
            document.getElementById('cancel-edit').style.display = 'inline-block';
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      });

    } catch (err) {
      productsTable.innerHTML = '<tr><td colspan="6" style="color:var(--maroon)">Failed to load products.</td></tr>';
    }
  }

  // Cancel edit
  document.getElementById('cancel-edit').addEventListener('click', () => {
    productForm.reset();
    document.getElementById('product_id').value = '';
    document.getElementById('form-title').innerText = 'Add New Sculpture';
    document.getElementById('cancel-edit').style.display = 'none';
  });

  // Submit product
  productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('product_id').value;
    const url = id ? `/api/admin/products/${id}` : '/api/admin/products';
    const method = id ? 'PUT' : 'POST';
    
    const formData = new FormData(productForm);
    // Handle checkbox explicitly
    const payload = Object.fromEntries(formData);
    payload.featured = document.getElementById('featured').checked ? 1 : 0;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (!data.success) {
        alert(data.message || 'Error saving product');
        return;
      }
      
      document.getElementById('cancel-edit').click(); // Reset form
      loadProducts();
    } catch (err) {
      alert('Network error');
    }
  });

  // ==========================================================
  // ENQUIRIES MANAGEMENT
  // ==========================================================
  
  const enquiriesTable = document.getElementById('enquiries-tbody');
  const badgeNew = document.getElementById('badge-new-count');

  async function loadEnquiries() {
    try {
      const res = await fetch('/api/admin/enquiries');
      const data = await res.json();
      
      if (!data.success) throw new Error();

      // Update badge
      if (data.newCount > 0) {
        badgeNew.innerText = data.newCount;
        badgeNew.style.display = 'inline-block';
      } else {
        badgeNew.style.display = 'none';
      }

      enquiriesTable.innerHTML = data.data.map(e => {
        let badgeClass = 'badge-new';
        if (e.status === 'read') badgeClass = 'badge-read';
        if (e.status === 'replied') badgeClass = 'badge-replied';
        if (e.status === 'archived') badgeClass = 'badge-archived';
        
        const date = new Date(e.created_at).toLocaleDateString();
        
        return `
        <tr class="enquiry-row ${e.status === 'new' ? 'unread' : ''}">
          <td><span class="badge ${badgeClass}">${e.status.toUpperCase()}</span></td>
          <td>${date}</td>
          <td>${e.name}<br><a href="mailto:${e.email}" class="text-link" style="font-size:12px">${e.email}</a></td>
          <td>${e.product_name || '<em>General</em>'}</td>
          <td><div class="enquiry-msg">${e.message}</div></td>
          <td class="actions-cell">
            <select class="status-select" data-id="${e.id}" style="padding:4px; font-size:12px; margin-right:5px">
              <option value="new" ${e.status === 'new' ? 'selected' : ''}>New</option>
              <option value="read" ${e.status === 'read' ? 'selected' : ''}>Read</option>
              <option value="replied" ${e.status === 'replied' ? 'selected' : ''}>Replied</option>
              <option value="archived" ${e.status === 'archived' ? 'selected' : ''}>Archived</option>
            </select>
          </td>
        </tr>
      `}).join('');

      // Wire status selects
      document.querySelectorAll('.status-select').forEach(sel => {
        sel.addEventListener('change', async (e) => {
          await fetch(`/api/admin/enquiries/${e.target.dataset.id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: e.target.value })
          });
          loadEnquiries(); // Refresh to update colours/badge
        });
      });

    } catch (err) {
      enquiriesTable.innerHTML = '<tr><td colspan="6" style="color:var(--maroon)">Failed to load enquiries.</td></tr>';
    }
  }

  // Initial loads
  loadProducts();
  loadEnquiries();
});
