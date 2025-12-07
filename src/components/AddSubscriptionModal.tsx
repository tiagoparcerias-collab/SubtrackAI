import React, { useState, useEffect } from "react";
import { Subscription } from "../types";
import { X, Upload, Search, Loader2, Mail } from "lucide-react";
import {
  analyzeSubscriptionImage,
  searchSubscriptionPrice,
} from "../services/geminiService";
import { StorageService } from "../services/storageService";

interface AddSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sub: Omit<Subscription, "id">) => void;
  editData?: Subscription | null;
}

const AddSubscriptionModal: React.FC<AddSubscriptionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    currency: "$",
    billingCycle: "monthly",
    nextPaymentDate: new Date().toISOString().split("T")[0],
    category: "Entertainment",
    email: "",
  });

  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<{
    text: string;
    links: any[];
  } | null>(null);

  useEffect(() => {
    // Load categories for the current user (if logged in, otherwise defaults)
    const user = StorageService.getCurrentUser();
    if (user) {
      setAvailableCategories(StorageService.getUserCategories(user.email));
    } else {
      setAvailableCategories([
        "Entertainment",
        "Utilities",
        "Software",
        "Insurance",
        "Other",
      ]);
    }

    if (editData) {
      setFormData({
        name: editData.name,
        price: editData.price.toString(),
        currency: editData.currency,
        billingCycle: editData.billingCycle,
        nextPaymentDate: editData.nextPaymentDate.split("T")[0],
        category: editData.category,
        email: editData.email || "",
      });
    } else {
      // Reset form
      setFormData({
        name: "",
        price: "",
        currency: "$",
        billingCycle: "monthly",
        nextPaymentDate: new Date().toISOString().split("T")[0],
        category: "Entertainment",
        email: "",
      });
    }
    setSearchResult(null);
  }, [editData, isOpen]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = (reader.result as string).split(",")[1];
        const extractedData = await analyzeSubscriptionImage(
          base64String,
          file.type
        );

        if (extractedData) {
          setFormData((prev) => ({
            ...prev,
            name: extractedData.name || prev.name,
            price: extractedData.price
              ? extractedData.price.toString()
              : prev.price,
            currency: extractedData.currency || prev.currency,
            category: extractedData.category || prev.category,
            nextPaymentDate: extractedData.date || prev.nextPaymentDate,
          }));
        }
        setIsAnalyzing(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setIsAnalyzing(false);
      alert("Failed to analyze image.");
    }
  };

  const handleSearchPrice = async () => {
    if (!formData.name) return;
    setIsSearching(true);
    setSearchResult(null);
    try {
      const result = await searchSubscriptionPrice(formData.name);
      setSearchResult({
        text: result.text || "",
        links: result.groundingChunks || [],
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: formData.name,
      price: parseFloat(formData.price),
      currency: formData.currency,
      billingCycle: formData.billingCycle as "monthly" | "yearly" | "weekly",
      nextPaymentDate: new Date(formData.nextPaymentDate).toISOString(),
      category: formData.category,
      email: formData.email,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {editData ? "Edit Subscription" : "Add Subscription"}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* AI Upload Section */}
          {!editData && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-indigo-900 text-sm">
                  Auto-fill from Invoice
                </h4>
                <p className="text-xs text-indigo-600 mt-1">
                  Upload a screenshot to extract details
                </p>
              </div>
              <label className="cursor-pointer bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition flex items-center">
                {isAnalyzing ? (
                  <Loader2 className="animate-spin mr-2" size={16} />
                ) : (
                  <Upload size={16} className="mr-2" />
                )}
                {isAnalyzing ? "Analyzing..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Service Name
              </label>
              <div className="flex gap-2">
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="flex-1 p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Netflix"
                />
                <button
                  type="button"
                  onClick={handleSearchPrice}
                  disabled={!formData.name || isSearching}
                  className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 disabled:opacity-50"
                  title="Check current prices online"
                >
                  {isSearching ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <Search size={20} />
                  )}
                </button>
              </div>
              {searchResult && (
                <div className="mt-2 text-xs bg-slate-50 p-2 rounded border border-slate-200">
                  <p className="text-slate-700 mb-1">
                    {searchResult.text.slice(0, 200)}...
                  </p>
                  {searchResult.links && searchResult.links.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {searchResult.links.map((link: any, idx: number) =>
                        link.web ? (
                          <a
                            key={idx}
                            href={link.web.uri}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            Source {idx + 1}
                          </a>
                        ) : null
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400">
                    {formData.currency}
                  </span>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    className="w-full pl-8 p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Currency
                </label>
                <input
                  type="text"
                  value={formData.currency}
                  onChange={(e) =>
                    setFormData({ ...formData, currency: e.target.value })
                  }
                  className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Billing Cycle
                </label>
                <select
                  value={formData.billingCycle}
                  onChange={(e) =>
                    setFormData({ ...formData, billingCycle: e.target.value })
                  }
                  className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Next Payment
                </label>
                <input
                  type="date"
                  value={formData.nextPaymentDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      nextPaymentDate: e.target.value,
                    })
                  }
                  className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Account Email
              </label>
              <div className="flex items-center border border-slate-200 rounded-lg px-2 focus-within:ring-2 focus-within:ring-blue-500">
                <Mail size={18} className="text-slate-400 mr-2" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="flex-1 p-2 outline-none"
                  placeholder="e.g. user@example.com"
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Useful if you use different emails for different services.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-200"
              >
                {editData ? "Save Changes" : "Add Subscription"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddSubscriptionModal;
