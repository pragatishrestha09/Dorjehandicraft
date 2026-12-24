document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  
  if (!form) return;

  const btn          = form.querySelector('button[type="submit"]');
  const btnText      = btn.innerText;
  const successMsg   = document.getElementById('form-success');
  const errorMsg     = document.getElementById('form-error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Reset UI
    successMsg.style.display = 'none';
    errorMsg.style.display = 'none';
    form.querySelectorAll('.field-error').forEach(el => el.remove());

    // Set loading state
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Sending...';

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (!response.ok) {
        // Validation errors from express-validator
        if (result.errors) {
          result.errors.forEach(err => {
            const input = form.querySelector(`[name="${err.path}"]`);
            if (input) {
              const errEl = document.createElement('div');
              errEl.className = 'field-error';
              errEl.innerText = err.msg;
              input.parentNode.appendChild(errEl);
            }
          });
        } else {
          throw new Error(result.message || 'Failed to submit enquiry.');
        }
      } else {
        // Success
        form.reset();
        successMsg.innerText = result.message;
        successMsg.style.display = 'block';
      }
    } catch (err) {
      errorMsg.innerText = err.message;
      errorMsg.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.innerText = btnText;
    }
  });
});
