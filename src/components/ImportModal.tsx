import React, { useState } from "react";
import { Subscription } from "../types";
import { X, FileText, Check, Loader2, Search, AlertCircle } from "lucide-react";
import { extractSubscriptionsFromText } from "../services/geminiService";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (subs: Omit<Subscription, "id" | "nextPaymentDate">[]) => void;
}

const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [inputText, setInputText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectedSubs, setDetectedSubs] = useState<any[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setIsAnalyzing(true);
    setHasSearched(true);
    setDetectedSubs([]);
    try {
      const results = await extractSubscriptionsFromText(inputText);
      setDetectedSubs(results);
      // Select all by default
      setSelectedIndices(results.map((_, i) => i));
    } catch (error) {
      console.error(error);
      alert("Could not analyze text. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleSelection = (index: number) => {
    setSelectedIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleConfirmImport = () => {
    const subsToImport = detectedSubs.filter((_, i) =>
      selectedIndices.includes(i)
    );
    onImport(subsToImport);
    onClose();
    // Reset state
    setInputText("");
    setDetectedSubs([]);
    setHasSearched(false);
  };

  const resetSearch = () => {
    setDetectedSubs([]);
    setHasSearched(false);
    setInputText("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Search size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Smart Import</h2>
              <p className="text-xs text-slate-500">
                Paste data from Google Pay, Bank Statements, or Emails
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!hasSearched ? (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-sm text-amber-800">
                <div className="flex items-start">
                  <AlertCircle
                    size={18}
                    className="mr-2 mt-0.5 flex-shrink-0"
                  />
                  <div>
                    <strong>How to import from Google:</strong>
                    <ol className="list-decimal ml-4 mt-1 space-y-1 text-xs">
                      <li>
                        Go to{" "}
                        <a
                          href="https://myactivity.google.com/product/gpay"
                          target="_blank"
                          rel="noreferrer"
                          className="underline font-semibold"
                        >
                          Google Pay Activity
                        </a>
                        .
                      </li>
                      <li>
                        Press <strong>Ctrl + A</strong> (Select All) on your
                        keyboard.
                      </li>
                      <li>
                        Press <strong>Ctrl + C</strong> (Copy).
                      </li>
                      <li>
                        Paste everything into the box below. Gemini will filter
                        out the noise.
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste the copied text here..."
                className="w-full h-64 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-mono bg-slate-50 resize-none"
              />
              <button
                onClick={handleAnalyze}
                disabled={!inputText.trim() || isAnalyzing}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Analyzing Text...</span>
                  </>
                ) : (
                  <>
                    <FileText size={20} />
                    <span>Find Subscriptions</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-slate-800">
                  {detectedSubs.length > 0
                    ? `Found ${detectedSubs.length} Subscriptions`
                    : "No Subscriptions Found"}
                </h3>
                <button
                  onClick={resetSearch}
                  className="text-sm text-blue-600 hover:underline"
                >
                  Try Again
                </button>
              </div>

              {detectedSubs.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  <FileText className="mx-auto text-slate-300 mb-3" size={48} />
                  <p className="text-slate-600 font-medium">
                    We couldn't find any clear subscriptions.
                  </p>
                  <p className="text-slate-400 text-sm mt-1 max-w-xs mx-auto">
                    Try copying a smaller section of your statement, or ensure
                    the text includes dates and prices clearly.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {detectedSubs.map((sub, idx) => (
                    <div
                      key={idx}
                      onClick={() => toggleSelection(idx)}
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                        selectedIndices.includes(idx)
                          ? "border-blue-500 bg-blue-50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-5 h-5 rounded border flex items-center justify-center ${
                            selectedIndices.includes(idx)
                              ? "bg-blue-600 border-blue-600"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {selectedIndices.includes(idx) && (
                            <Check size={12} className="text-white" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{sub.name}</p>
                          <p className="text-xs text-slate-500">
                            {sub.category} • {sub.billingCycle}
                          </p>
                        </div>
                      </div>
                      <div className="font-semibold text-slate-700">
                        {sub.currency}
                        {sub.price}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {detectedSubs.length > 0 && (
          <div className="p-6 border-t border-slate-100">
            <button
              onClick={handleConfirmImport}
              disabled={selectedIndices.length === 0}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold transition shadow-lg shadow-emerald-200 disabled:opacity-50"
            >
              Import {selectedIndices.length} Subscriptions
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImportModal;
