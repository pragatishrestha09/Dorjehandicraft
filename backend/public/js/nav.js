document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks  = document.querySelector('.links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.contains('open');
      navLinks.classList.toggle('open');
      navToggle.innerHTML = isOpen ? '&#9776;' : '&times;'; // Hamburger to X
    });
  }

  // Close mobile nav when clicking a link
  const links = document.querySelectorAll('nav.links a');
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      if (navToggle) navToggle.innerHTML = '&#9776;';
    });
  });
});
