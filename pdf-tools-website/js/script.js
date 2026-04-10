document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle
  const menuToggle = document.getElementById('menuToggle');
  const navCenter = document.querySelector('.nav-center');
  if (menuToggle && navCenter) {
    menuToggle.addEventListener('click', () => navCenter.classList.toggle('active'));
  }

  // Mobile Dropdown expansion
  const dropBtn = document.querySelector('.dropbtn');
  const dropdown = document.querySelector('.dropdown');
  if(dropBtn && dropdown && window.innerWidth <= 768) {
     dropBtn.addEventListener('click', (e) => {
         e.preventDefault();
         dropdown.classList.toggle('active');
     });
  }

  // Dark Mode Toggle
  const themeToggle = document.getElementById('themeToggle');
  const currentTheme = localStorage.getItem('theme') || 'light';
  if(currentTheme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const theme = document.documentElement.getAttribute('data-theme');
      if (theme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      }
    });
  }

  // File Upload Logic
  const uploadContainer = document.getElementById('uploadContainer');
  const fileInput = document.getElementById('fileInput');
  const selectFileBtn = document.getElementById('selectFileBtn');
  
  if (uploadContainer && fileInput) {
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      uploadContainer.addEventListener(eventName, preventDefaults, false);
      document.body.addEventListener(eventName, preventDefaults, false);
    });
    ['dragenter', 'dragover'].forEach(eventName => {
      uploadContainer.addEventListener(eventName, () => uploadContainer.classList.add('dragover'), false);
    });
    ['dragleave', 'drop'].forEach(eventName => {
      uploadContainer.addEventListener(eventName, () => uploadContainer.classList.remove('dragover'), false);
    });
    uploadContainer.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files), false);
    if(selectFileBtn) selectFileBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', function() { handleFiles(this.files); });
  }
});

function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }

// UI Helpers
const UI = {
  showLoading: (message = 'Processing your PDF...') => {
    const overlay = document.getElementById('loadingOverlay');
    const text = document.querySelector('.loading-text');
    if (overlay) {
      if (text) text.innerText = message;
      overlay.classList.add('active');
    }
  },
  hideLoading: () => {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.classList.remove('active');
  },
  showWorkspace: () => {
    const uploadArea = document.getElementById('uploadContainer');
    const workspace = document.getElementById('workspace');
    const toolHeader = document.querySelector('.tool-header');
    if (uploadArea) uploadArea.style.display = 'none';
    if (toolHeader) toolHeader.style.display = 'none';
    if (workspace) workspace.classList.add('active');
  },
  showResult: () => {
    const workspace = document.getElementById('workspace');
    const uploadArea = document.getElementById('uploadContainer');
    const resultArea = document.getElementById('resultArea');
    if (workspace) workspace.classList.remove('active');
    if (uploadArea) uploadArea.style.display = 'none';
    if (resultArea) resultArea.classList.add('active');
  },
  resetUI: () => {
    const uploadArea = document.getElementById('uploadContainer');
    const workspace = document.getElementById('workspace');
    const resultArea = document.getElementById('resultArea');
    const toolHeader = document.querySelector('.tool-header');
    if (toolHeader) toolHeader.style.display = 'block';
    if (uploadArea) uploadArea.style.display = 'flex';
    if (workspace) workspace.classList.remove('active');
    if (resultArea) resultArea.classList.remove('active');
  },
  downloadFile: (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); window.URL.revokeObjectURL(url); }, 0);
  }
};
