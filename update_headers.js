const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname);

const headerHTML = `
  <header>
    <nav class="navbar">
      <div class="nav-left">
        <a href="index.html" class="logo"><i class="fa-solid fa-file-pdf"></i> PDF Tools</a>
      </div>
      <div class="nav-center">
        <ul class="nav-menu">
          <li class="dropdown">
            <a href="#" class="dropbtn">TOOLS <i class="fa-solid fa-chevron-down" style="font-size:0.8rem"></i></a>
            <div class="dropdown-content">
              <div class="dropdown-column">
                <h4>Page Management</h4>
                <a href="merge.html">Merge PDF</a>
                <a href="split.html">Split PDF</a>
                <a href="reorder.html">Reorder Pages</a>
                <a href="delete-pages.html">Delete Pages</a>
                <a href="extract-pages.html">Extract Pages</a>
                <a href="duplicate-pages.html">Duplicate Pages</a>
                <a href="remove-blank-pages.html">Remove Blank Pages</a>

                <h4 style="margin-top:1.5rem">Security</h4>
                <a href="protect-pdf.html">Protect PDF</a>
              </div>
              <div class="dropdown-column">
                <h4>Conversion Tools</h4>
                <a href="jpg-to-pdf.html">JPG to PDF</a>
                <a href="png-to-pdf.html">PNG to PDF</a>
                <a href="webp-to-pdf.html">WEBP to PDF</a>
                <a href="images-to-pdf.html">Images to PDF</a>
                <div style="height:5px;"></div>
                <a href="pdf-to-jpg.html">PDF to JPG</a>
                <a href="pdf-to-png.html">PDF to PNG</a>
                <a href="pdf-pages-to-images.html">PDF Pages to Images</a>
                <div style="height:5px;"></div>
                <a href="txt-to-pdf.html">TXT to PDF</a>
                <a href="html-to-pdf.html">HTML to PDF</a>
                <a href="csv-to-pdf.html">CSV to PDF</a>
                <a href="json-to-pdf.html">JSON to PDF</a>
              </div>
              <div class="dropdown-column">
                <h4>Watermark & Metadata</h4>
                <a href="add-watermark.html">Add Text Watermark</a>
                <a href="add-image-watermark.html">Add Image Watermark</a>
                <a href="add-page-numbers.html">Add Page Numbers</a>
                <a href="add-header-footer.html">Add Header/Footer</a>
                <div style="height:5px;"></div>
                <a href="metadata-viewer.html">View Metadata</a>
                <a href="metadata-editor.html">Edit Metadata</a>
                <a href="metadata-remover.html">Remove Metadata</a>
                <a href="pdf-to-text.html">Extract Text</a>
                
                <h4 style="margin-top:1.5rem">Layout & Utils</h4>
                <a href="crop-pdf.html">Crop PDF</a>
                <a href="resize-pdf.html">Resize PDF</a>
                <a href="change-orientation.html">Change Orientation</a>
                <a href="rotate.html">Rotate PDF</a>
                <a href="compress.html">Compress PDF</a>
                <a href="preview-pdf.html">Preview PDF</a>
              </div>
            </div>
          </li>
        </ul>
      </div>
      <div class="nav-right">
        <button id="themeToggle" class="theme-toggle" title="Toggle Dark Mode">
          <i class="fa-solid fa-moon"></i>
        </button>
        <div class="menu-toggle" id="menuToggle">
          <i class="fa-solid fa-bars"></i>
        </div>
      </div>
    </nav>
  </header>
`.trim();

const footerHTML = `
  <footer>
    <div class="footer-content">
      <div class="footer-col">
        <div class="footer-logo">
          <i class="fa-solid fa-file-pdf"></i> PDF Tools
        </div>
        <p style="margin-top:1rem;color:var(--text-secondary);max-width:300px;">
          The ultimate suite of completely free, secure, and client-side PDF tools. No servers, no tracking.
        </p>
      </div>
      <div class="footer-col">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="merge.html">Merge PDF</a></li>
          <li><a href="split.html">Split PDF</a></li>
          <li><a href="compress.html">Compress PDF</a></li>
          <li><a href="pdf-to-jpg.html">PDF to JPG</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>More Tools</h4>
        <ul>
          <li><a href="protect-pdf.html">Protect PDF</a></li>
          <li><a href="html-to-pdf.html">HTML to PDF</a></li>
          <li><a href="txt-to-pdf.html">TXT to PDF</a></li>
          <li><a href="metadata-editor.html">Edit Metadata</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; 2026 PDF Tools. Built with fully vanilla client-side frameworks.</p>
    </div>
  </footer>
`.trim();

const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace Header
  content = content.replace(/<header>[\s\S]*?<\/header>/, headerHTML);
  // Replace Footer
  content = content.replace(/<footer>[\s\S]*?<\/footer>/, footerHTML);

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Updated ' + file);
});
