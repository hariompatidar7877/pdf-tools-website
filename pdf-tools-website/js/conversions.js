// Specialized logic for rasterizations, text/data integrations, and heavy conversions

const Conversions = {
  // === PDF to Images (Requires pdf.js and JSZip) ===
  pdfToImages: async (file, format = 'image/jpeg') => {
    // format: 'image/jpeg' or 'image/png'
    if(typeof pdfjsLib === 'undefined') throw new Error("pdf.js is not loaded.");
    if(typeof JSZip === 'undefined') throw new Error("JSZip is not loaded.");
    
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const zip = new JSZip();
    const totalPages = pdf.numPages;

    for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 }); // Hi-res scale
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: ctx, viewport: viewport }).promise;

        // Convert canvas to blob based on format
        const blob = await new Promise(resolve => canvas.toBlob(resolve, format, 0.9));
        
        const ext = format === 'image/jpeg' ? 'jpg' : 'png';
        zip.file(`page_${i}.${ext}`, blob);
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    return zipBlob;
  },

  // === Text & Data to PDF (Requires jsPDF) ===
  textToPdf: async (text) => {
    if(typeof window.jspdf === 'undefined') throw new Error("jsPDF is not loaded.");
    const { jsPDF } = window.jspdf;
    
    const doc = new jsPDF();
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    // Wrap text to fit page width
    const splitText = doc.splitTextToSize(text, pageWidth - (margin * 2));
    
    // Add pages if text is too long
    let y = margin;
    const lineHeight = 7;
    const pageHeight = doc.internal.pageSize.getHeight();

    for (let i = 0; i < splitText.length; i++) {
      if (y + lineHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(splitText[i], margin, y);
      y += lineHeight;
    }

    return doc.output('blob');
  },

  htmlToPdf: async (elementId) => {
    if(typeof window.jspdf === 'undefined' || typeof html2canvas === 'undefined') {
       throw new Error("jsPDF or html2canvas is not loaded.");
    }
    const { jsPDF } = window.jspdf;
    
    const element = document.getElementById(elementId);
    if(!element) throw new Error("Element not found.");

    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    // basic one-page logic for now (handling giant divs spanning multipages requires complex slice)
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.min(pdfHeight, pdf.internal.pageSize.getHeight()));

    return pdf.output('blob');
  },

  csvToPdf: async (csvText) => {
    if(typeof window.jspdf === 'undefined') throw new Error("jsPDF is not loaded.");
    if(typeof window.jspdf.jsPDF.API.autoTable === 'undefined') throw new Error("jsPDF-AutoTable is not loaded.");
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const rows = csvText.trim().split('\n').map(row => row.split(','));
    const headers = rows.shift();

    doc.autoTable({
      head: [headers],
      body: rows,
      theme: 'grid',
      styles: { fontSize: 8 }
    });

    return doc.output('blob');
  },

  jsonToPdf: async (jsonText) => {
    if(typeof window.jspdf === 'undefined') throw new Error("jsPDF is not loaded.");
    if(typeof window.jspdf.jsPDF.API.autoTable === 'undefined') throw new Error("jsPDF-AutoTable is not loaded.");
    
    let data;
    try {
       data = JSON.parse(jsonText);
    } catch(e) { throw new Error("Invalid JSON."); }

    if(!Array.isArray(data)) data = [data]; // convert single object to array of 1
    if(data.length === 0) throw new Error("Empty JSON array.");

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const headers = Object.keys(data[0]);
    const body = data.map(obj => headers.map(key => obj[key] ? obj[key].toString() : ''));

    doc.autoTable({
      head: [headers],
      body: body,
      theme: 'grid',
      styles: { fontSize: 8 }
    });

    return doc.output('blob');
  },

  // === Extract Text (Requires pdf.js) ===
  extractText: async (file) => {
    if(typeof pdfjsLib === 'undefined') throw new Error("pdf.js is not loaded.");
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const totalPages = pdf.numPages;
    let fullText = '';

    for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += `--- Page ${i} ---\n${pageText}\n\n`;
    }

    return fullText;
  },

  // === Metadata Ops (Requires pdf-lib) ===
  getMetadata: async (file) => {
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
    return {
      title: pdfDoc.getTitle(),
      author: pdfDoc.getAuthor(),
      subject: pdfDoc.getSubject(),
      keywords: pdfDoc.getKeywords()
    };
  },

  updateMetadata: async (file, metaObj) => {
    const { PDFDocument } = PDFLib;
    const pdfDoc = await PDFDocument.load(await file.arrayBuffer());
    if (metaObj.title) pdfDoc.setTitle(metaObj.title);
    else pdfDoc.setTitle(''); // remove if empty

    if (metaObj.author) pdfDoc.setAuthor(metaObj.author);
    else pdfDoc.setAuthor('');

    if (metaObj.subject) pdfDoc.setSubject(metaObj.subject);
    else pdfDoc.setSubject('');

    if (metaObj.keywords) pdfDoc.setKeywords([metaObj.keywords]); // pdf-lib handles arrays
    else pdfDoc.setKeywords([]);

    return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
  },

  removeMetadata: async (file) => {
    return await Conversions.updateMetadata(file, {title:'', author:'', subject:'', keywords:''});
  }
};
