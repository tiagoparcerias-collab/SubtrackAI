import React, { useState } from "react";
import { Subscription } from "../types";
import { getFinancialAdvice } from "../services/geminiService";
import { Lightbulb, Brain, ChevronRight } from "lucide-react";

interface ThinkingAdvisorProps {
  subscriptions: Subscription[];
}

const ThinkingAdvisor: React.FC<ThinkingAdvisorProps> = ({ subscriptions }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGetAdvice = async () => {
    setLoading(true);
    try {
      const result = await getFinancialAdvice(subscriptions);
      setAdvice(result || "No advice generated.");
    } catch (error) {
      setAdvice("Error analyzing data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-6 border border-blue-100">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <Brain className="text-indigo-600" size={24} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">
              Financial Advisor (Deep Thinking)
            </h3>
            <p className="text-sm text-slate-600">
              Uses Gemini 3 Pro to analyze your spending habits
            </p>
          </div>
        </div>
        {!advice && !loading && (
          <button
            onClick={handleGetAdvice}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg"
          >
            <span>Analyze Now</span>
            <ChevronRight size={16} />
          </button>
        )}
      </div>

      {loading && (
        <div className="space-y-3 animate-pulse">
          <div className="h-4 bg-indigo-200 rounded w-3/4"></div>
          <div className="h-4 bg-indigo-200 rounded w-1/2"></div>
          <div className="h-4 bg-indigo-200 rounded w-5/6"></div>
          <p className="text-xs text-indigo-500 font-medium mt-2">
            Gemini is thinking deeply about your finances...
          </p>
        </div>
      )}

      {advice && !loading && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-indigo-100 text-slate-700 text-sm leading-relaxed whitespace-pre-line animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center mb-2 text-indigo-600 font-semibold">
            <Lightbulb size={18} className="mr-2" />
            Insight Report
          </div>
          {advice}
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setAdvice(null)}
              className="text-xs text-slate-400 hover:text-slate-600 underline"
            >
              Close Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThinkingAdvisor;
