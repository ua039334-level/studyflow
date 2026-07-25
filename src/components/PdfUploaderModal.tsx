import React, { useState } from 'react';
import { UploadedPdf } from '../types';
import { extractTextFromPdf } from '../utils/pdf';
import { Upload, X, FileText, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface PdfUploaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPdfUploaded: (pdf: UploadedPdf) => void;
}

export const PdfUploaderModal: React.FC<PdfUploaderModalProps> = ({
  isOpen,
  onClose,
  onPdfUploaded,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [extractedPdfData, setExtractedPdfData] = useState<{ text: string; pageCount: number } | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFile(selected);
    setError(null);
    setPreviewText(null);
    setExtractedPdfData(null);
    setIsExtracting(true);

    try {
      const result = await extractTextFromPdf(selected);
      setExtractedPdfData(result);
      setPreviewText(result.text.slice(0, 800) + (result.text.length > 800 ? '...' : ''));
    } catch (err: any) {
      console.error('PDF Upload Error:', err);
      setError(err.message || 'Failed to extract text from PDF.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSave = () => {
    if (!file || !extractedPdfData) return;

    const newPdf: UploadedPdf = {
      id: `pdf-${Date.now()}`,
      fileName: file.name,
      extractedText: extractedPdfData.text,
      uploadDate: new Date().toISOString(),
      pageCount: extractedPdfData.pageCount,
    };

    onPdfUploaded(newPdf);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full text-slate-100 shadow-2xl relative space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h2 className="text-lg font-bold flex items-center gap-2 text-slate-100">
            <FileText className="w-5 h-5 text-sky-400" />
            Upload PDF Study Notes
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dropzone */}
        <div className="border-2 border-dashed border-slate-700 hover:border-sky-500 rounded-2xl p-6 text-center transition-colors bg-slate-800/40 relative">
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <Upload className="w-10 h-10 text-sky-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-200">
            {file ? file.name : 'Click or Drag & Drop PDF here'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Accepts PDF documents up to 20MB. Text is parsed client-side using PDF.js.
          </p>
        </div>

        {/* Extraction Progress */}
        {isExtracting && (
          <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center gap-3 text-sky-400 text-xs font-semibold">
            <Loader2 className="w-5 h-5 animate-spin" />
            Extracting text from PDF document...
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Preview State */}
        {previewText && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Text Extracted Successfully ({extractedPdfData?.pageCount} Pages)
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 max-h-36 overflow-y-auto text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
              {previewText}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-slate-300 hover:bg-slate-800 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!extractedPdfData || isExtracting}
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-md shadow-sky-500/20 disabled:opacity-50 transition-all"
          >
            Attach & Save PDF
          </button>
        </div>
      </div>
    </div>
  );
};
