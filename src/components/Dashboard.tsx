import React, { useMemo, useState } from "react";
import { Subscription } from "../types";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import {
  DollarSign,
  Calendar,
  TrendingUp,
  Share2,
  X,
  Copy,
  Mail,
  Smartphone,
} from "lucide-react";

interface DashboardProps {
  subscriptions: Subscription[];
}

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

const Dashboard: React.FC<DashboardProps> = ({ subscriptions }) => {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  const stats = useMemo(() => {
    const totalMonthly = subscriptions.reduce((acc, sub) => {
      let price = sub.price;
      if (sub.billingCycle === "yearly") price = sub.price / 12;
      if (sub.billingCycle === "weekly") price = sub.price * 4;
      return acc + price;
    }, 0);

    const categories: Record<string, number> = {};
    subscriptions.forEach((sub) => {
      let price = sub.price;
      // Normalize to monthly for chart
      if (sub.billingCycle === "yearly") price = sub.price / 12;
      if (sub.billingCycle === "weekly") price = sub.price * 4;

      categories[sub.category] = (categories[sub.category] || 0) + price;
    });

    const chartData = Object.keys(categories).map((key) => ({
      name: key,
      value: parseFloat(categories[key].toFixed(2)),
    }));

    // Sort descending
    chartData.sort((a, b) => b.value - a.value);

    const topCategory = chartData.length > 0 ? chartData[0].name : "N/A";

    return { totalMonthly, chartData, topCategory };
  }, [subscriptions]);

  const shareText = `📊 My Subscription Summary

💰 Monthly Cost: $${stats.totalMonthly.toFixed(2)}
📅 Active Subs: ${subscriptions.length}
🏆 Top Category: ${stats.topCategory}
📈 Yearly Projection: $${(stats.totalMonthly * 12).toFixed(2)}

Tracked with SubTrack AI`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const handleEmail = () => {
    window.location.href = `mailto:?subject=My Monthly Spending Summary&body=${encodeURIComponent(
      shareText
    )}`;
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Subscription Report",
          text: shareText,
        });
      } catch (e) {
        // Ignore abort errors
        console.log("Share cancelled");
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      <div className="flex justify-end mb-2">
        <button
          onClick={() => setIsShareOpen(true)}
          className="flex items-center space-x-2 text-blue-600 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors font-medium text-sm"
        >
          <Share2 size={16} />
          <span>Share Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Cost Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 rounded-full text-blue-600">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Monthly Cost</p>
            <h3 className="text-2xl font-bold text-slate-800">
              ${stats.totalMonthly.toFixed(2)}
            </h3>
          </div>
        </div>

        {/* Active Subs Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 rounded-full text-emerald-600">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Active Subscriptions
            </p>
            <h3 className="text-2xl font-bold text-slate-800">
              {subscriptions.length}
            </h3>
          </div>
        </div>

        {/* Yearly Projection Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-purple-50 rounded-full text-purple-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Yearly Projection
            </p>
            <h3 className="text-2xl font-bold text-slate-800">
              ${(stats.totalMonthly * 12).toFixed(2)}
            </h3>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          Spend by Category
        </h3>
        <div className="h-64 w-full">
          {stats.chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `$${value}`} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400">
              No data to display
            </div>
          )}
        </div>
      </div>

      {/* Share Modal */}
      {isShareOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-semibold text-slate-800">Share Report</h3>
              <button
                onClick={() => setIsShareOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl text-sm font-mono text-slate-600 whitespace-pre-wrap border border-slate-200">
                {shareText}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleCopy}
                  className="flex items-center justify-center space-x-2 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition-colors"
                >
                  <Copy size={18} />
                  <span>{copyFeedback ? "Copied!" : "Copy Text"}</span>
                </button>

                <button
                  onClick={handleEmail}
                  className="flex items-center justify-center space-x-2 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition-colors"
                >
                  <Mail size={18} />
                  <span>Email</span>
                </button>
              </div>

              {typeof navigator.share === "function" && (
                <button
                  onClick={handleNativeShare}
                  className="w-full flex items-center justify-center space-x-2 p-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
                >
                  <Smartphone size={18} />
                  <span>Share via App...</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
