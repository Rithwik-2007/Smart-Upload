
import React, { useState, useCallback, useRef } from 'react';
import { 
  FileUp, 
  Settings, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight, 
  RefreshCcw, 
  Download,
  BrainCircuit,
  Image as ImageIcon
} from 'lucide-react';
import { parseRulesWithGemini } from './services/geminiService';
import { processImage } from './services/imageProcessor';
import { Constraints, ProcessedFile } from './types';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [rulesText, setRulesText] = useState("");
  const [constraints, setConstraints] = useState<Constraints | null>(null);
  const [processedFile, setProcessedFile] = useState<ProcessedFile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        setError("Please select an image file (JPG, PNG, or WEBP).");
        return;
      }
      setFile(selectedFile);
      setError(null);
      setStep(2);
    }
  };

  const handleAnalyzeRules = async () => {
    if (!rulesText.trim()) {
      setError("Please enter some upload rules.");
      return;
    }
    setIsParsing(true);
    setError(null);
    try {
      const parsed = await parseRulesWithGemini(rulesText);
      setConstraints(parsed);
      setStep(3);
    } catch (err) {
      setError("Failed to analyze rules. Please try again or enter manually.");
      console.error(err);
    } finally {
      setIsParsing(false);
    }
  };

  const handleProcessImage = async () => {
    if (!file || !constraints) return;
    setIsProcessing(true);
    setError(null);
    try {
      const result = await processImage(file, constraints);
      setProcessedFile(result);
      setStep(4);
    } catch (err) {
      setError("Failed to process image. The constraints might be too tight.");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setRulesText("");
    setConstraints(null);
    setProcessedFile(null);
    setError(null);
    setStep(1);
  };

  const downloadProcessed = () => {
    if (!processedFile) return;
    const link = document.createElement('a');
    link.href = processedFile.url;
    link.download = processedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-xl flex flex-col font-sans">
      {/* Header */}
      <header className="bg-indigo-600 text-white p-6 sticky top-0 z-10 shadow-md">
        <div className="flex items-center gap-3">
          <BrainCircuit className="w-8 h-8" />
          <div>
            <h1 className="text-xl font-bold tracking-tight">SmartUpload</h1>
            <p className="text-indigo-100 text-xs">Gemini-Powered Intelligent Resizer</p>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="flex justify-between px-8 py-4 bg-indigo-50 border-b border-indigo-100">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step >= i ? 'bg-indigo-600 text-white' : 'bg-indigo-200 text-indigo-400'
            }`}>
              {i}
            </div>
            <span className={`text-[10px] font-medium ${step >= i ? 'text-indigo-600' : 'text-indigo-300'}`}>
              {i === 1 ? 'Select' : i === 2 ? 'Rules' : i === 3 ? 'Process' : 'Ready'}
            </span>
          </div>
        ))}
      </div>

      <main className="flex-1 p-6 space-y-6 overflow-y-auto">
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-start gap-3 rounded animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Step 1: File Selection */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-indigo-500" />
              Start with your image
            </h2>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-indigo-200 rounded-xl p-10 flex flex-col items-center justify-center gap-4 bg-indigo-50/30 hover:bg-indigo-50 hover:border-indigo-400 transition-all cursor-pointer group"
            >
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <FileUp className="w-8 h-8 text-indigo-600" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-700">Click to upload</p>
                <p className="text-sm text-gray-500">JPG, PNG, or WEBP supported</p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
              />
            </div>
          </div>
        )}

        {/* Step 2: Rule Input */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-500" />
                What are the rules?
              </h2>
              <button onClick={() => setStep(1)} className="text-xs text-indigo-600 hover:underline">Change File</button>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 flex items-center gap-3">
              <div className="w-10 h-10 rounded overflow-hidden bg-white shrink-0">
                {file && <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" />}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium truncate">{file?.name}</p>
                <p className="text-xs text-gray-500">{(file!.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-600">Paste the website's upload requirements:</label>
              <textarea 
                value={rulesText}
                onChange={(e) => setRulesText(e.target.value)}
                placeholder="Example: 'Max 200KB, 400x400px, must be JPG format'"
                className="w-full h-32 p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-sm resize-none"
              />
            </div>

            <button 
              onClick={handleAnalyzeRules}
              disabled={isParsing || !rulesText.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 transition-all active:scale-95"
            >
              {isParsing ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <BrainCircuit className="w-5 h-5" />}
              {isParsing ? 'Analyzing with Gemini...' : 'Analyze Requirements'}
            </button>
          </div>
        )}

        {/* Step 3: Confirmation and Processing */}
        {step === 3 && constraints && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <h2 className="text-lg font-semibold text-gray-800">Review Constraints</h2>
            
            <div className="grid grid-cols-2 gap-3">
              <ConstraintCard label="Max Size" value={constraints.max_size_kb ? `${constraints.max_size_kb} KB` : "Auto"} />
              <ConstraintCard label="Dimensions" value={constraints.width_px ? `${constraints.width_px}×${constraints.height_px || 'auto'}` : "Original"} />
              <ConstraintCard label="Format" value={constraints.format?.toUpperCase() || "Original"} />
              <ConstraintCard label="Method" value="Local Processing" />
            </div>

            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700">
              <p><strong>Privacy Note:</strong> All processing happens locally in your browser. Your file is never sent to any server.</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setStep(2)}
                className="flex-1 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-xl transition-all"
              >
                Back
              </button>
              <button 
                onClick={handleProcessImage}
                disabled={isProcessing}
                className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 transition-all active:scale-95"
              >
                {isProcessing ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Settings className="w-5 h-5" />}
                {isProcessing ? 'Processing locally...' : 'Apply Changes'}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Result and "Injection" */}
        {step === 4 && processedFile && (
          <div className="space-y-4 animate-in zoom-in-95">
            <div className="flex flex-col items-center gap-2 mb-4">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h2 className="text-xl font-bold text-gray-800">Success!</h2>
              <p className="text-gray-500 text-sm">File is now compliant with the rules.</p>
            </div>

            <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-4">
              <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden relative group">
                <img src={processedFile.url} className="w-full h-full object-contain" />
                <div className="absolute inset-x-0 bottom-0 bg-black/50 p-2 text-white text-[10px] flex justify-between">
                   <span>{processedFile.width} x {processedFile.height}</span>
                   <span>{(processedFile.size / 1024).toFixed(1)} KB</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={downloadProcessed}
                  className="flex-1 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Download className="w-5 h-5" />
                  Download
                </button>
                <button 
                  onClick={reset}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 transition-all active:scale-95"
                >
                  <RefreshCcw className="w-5 h-5" />
                  Start Over
                </button>
              </div>
            </div>

            <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700 flex gap-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <p>You can now upload the downloaded file to the website without getting rejected.</p>
            </div>
          </div>
        )}
      </main>

      <footer className="p-4 text-center text-[10px] text-gray-400 border-t border-gray-100">
        Local Processing • Zero Data Leaving Browser • Gemini Intelligence
      </footer>
    </div>
  );
}

function ConstraintCard({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-indigo-50/50 border border-indigo-100 p-3 rounded-xl">
      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-sm font-semibold text-indigo-900">{value}</p>
    </div>
  );
}
