// EduRent — Main JS

document.addEventListener('DOMContentLoaded', function () {

  // Auto-dismiss alerts after 5 seconds
  const alerts = document.querySelectorAll('.alert');
  alerts.forEach(alert => {
    setTimeout(() => {
      const bsAlert = new bootstrap.Alert(alert);
      if (bsAlert) bsAlert.close();
    }, 5000);
  });

  // Animate stat numbers
  document.querySelectorAll('.stat-number').forEach(el => {
    const target = parseInt(el.textContent.trim(), 10);
    if (!isNaN(target) && target > 0) {
      let current = 0;
      const step = Math.ceil(target / 20);
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.childNodes[0].textContent = current;
        if (current >= target) clearInterval(timer);
      }, 40);
    }
  });

  // Active nav link highlighting
  const path = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('href') === path) {
      link.classList.add('active');
    }
  });

  // Confirm delete actions
  document.querySelectorAll('[data-confirm]').forEach(el => {
    el.addEventListener('click', function (e) {
      if (!confirm(this.dataset.confirm)) e.preventDefault();
    });
  });
});

// Image preview utility (used in add book form)
function previewImage(input, previewId) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img = document.getElementById(previewId);
    if (img) img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
