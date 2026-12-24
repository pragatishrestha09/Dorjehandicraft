document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('product-detail-root');
  if (!container) return;

  // Get slug from URL ?slug=...
  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get('slug');

  if (!slug) {
    container.innerHTML = `
      <div class="page-error">
        <h1>Product Not Found</h1>
        <p>No product specified. <a href="sculptures.html" class="text-link">Return to Collection</a>.</p>
      </div>
    `;
    return;
  }

  try {
    const res = await fetch(`/api/products/slug/${encodeURIComponent(slug)}`);
    const data = await res.json();

    if (!res.ok || !data.success) throw new Error(data.message || 'Failed to load product');

    const p = data.data;

    // Update document title
    document.title = `${p.name} — Himalayan Sacred Arts`;

    // Render product details
    container.innerHTML = `
      <div class="breadcrumbs">
        <a href="index.html">Home</a> <span>/</span> 
        <a href="sculptures.html">Collection</a> <span>/</span> 
        ${p.category}
      </div>
      
      <div class="product-detail-grid">
        
        <!-- Left: Image -->
        <div class="product-gallery">
          <img src="${p.image}" alt="${p.name} Sculpture">
        </div>

        <!-- Right: Info & Enquiry -->
        <div class="product-info-section">
          <h1>${p.name}</h1>
          <div class="product-price">NPR ${Number(p.price).toLocaleString()}</div>
          
          <div class="product-description">
            ${p.description.replace(/\n/g, '<br>')}
          </div>

          <div class="enquiry-box">
            <h3>Inquire About This Piece</h3>
            <p>Fill out the form below and our artisans will contact you directly.</p>
            
            <form id="contact-form">
              <input type="hidden" name="product_id" value="${p.id}">
              
              <div class="form-group">
                <label>Name</label>
                <input type="text" name="name" required>
              </div>
              
              <div class="form-group">
                <label>Email Address</label>
                <input type="email" name="email" required>
              </div>

              <div class="form-group">
                <label>Phone Number (Optional)</label>
                <input type="tel" name="phone">
              </div>
              
              <div class="form-group">
                <label>Message</label>
                <textarea name="message" required>I am interested in the ${p.name} sculpture. Please provide more information about shipping and availability.</textarea>
              </div>
              
              <div id="form-success" class="form-success" style="display:none"></div>
              <div id="form-error" class="form-error" style="display:none"></div>

              <button type="submit" class="btn-solid">Send Enquiry</button>
            </form>
          </div>

        </div>
      </div>
    `;

    // Re-initialize the enquiry form script for the newly rendered form
    // Since we dynamically injected it, we need to manually trigger the logic
    // we wrote in enquiry.js, or just duplicate the event listener setup here.
    // To keep it simple, we'll dispatch an event that enquiry.js can listen for,
    // or just copy the submit logic since it's a dynamic element.
    const form = document.getElementById('contact-form');
    if (form && typeof setupEnquiryForm === 'function') {
      setupEnquiryForm(form);
    } else if (form) {
      // Inline duplicate of the submission logic for the dynamic form
      const btn = form.querySelector('button[type="submit"]');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const sMsg = document.getElementById('form-success');
        const eMsg = document.getElementById('form-error');
        sMsg.style.display = 'none'; eMsg.style.display = 'none';
        form.querySelectorAll('.field-error').forEach(el => el.remove());
        btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Sending...';
        
        try {
          const formData = new FormData(form);
          const response = await fetch('/api/enquiries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(formData))
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.message || 'Submission failed');
          form.reset();
          sMsg.innerText = result.message;
          sMsg.style.display = 'block';
        } catch (err) {
          eMsg.innerText = err.message;
          eMsg.style.display = 'block';
        } finally {
          btn.disabled = false; btn.innerText = 'Send Enquiry';
        }
      });
    }

  } catch (err) {
    container.innerHTML = `
      <div class="page-error">
        <h1>Error</h1>
        <p>${err.message}</p>
        <a href="sculptures.html" class="btn-outline" style="margin-top:20px">Return to Collection</a>
      </div>
    `;
  }
});
