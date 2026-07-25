import * as pdfjsLib from 'pdfjs-dist';

// Configure CDN worker for pdfjs-dist
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.10.38'}/pdf.worker.min.mjs`;

export async function extractTextFromPdf(file: File): Promise<{ text: string; pageCount: number }> {
  if (!file) {
    throw new Error('No file selected.');
  }
  
  if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
    throw new Error('Invalid file format. Please upload a .pdf document.');
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error('File size is too large (exceeds 20MB limit).');
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    let fullText = '';
    const pageCount = pdf.numPages;

    for (let i = 1; i <= pageCount; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageStrings = textContent.items
        .map((item: any) => item.str)
        .filter((str: string) => str && str.trim().length > 0);
      
      if (pageStrings.length > 0) {
        fullText += `--- Page ${i} ---\n${pageStrings.join(' ')}\n\n`;
      }
    }

    if (!fullText.trim()) {
      throw new Error('No extractable text found in this PDF. It may contain scanned images without text.');
    }

    return { text: fullText.trim(), pageCount };
  } catch (err: any) {
    console.error('PDF Extraction Error:', err);
    if (err.message && typeof err.message === 'string') {
      throw new Error(err.message);
    }
    throw new Error('Failed to parse PDF document. The file might be corrupted or password-protected.');
  }
}
