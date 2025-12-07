import React, { useState, useEffect } from "react";
import { UserProfile } from "../types";
import { StorageService } from "../services/storageService";
import {
  LogOut,
  Upload,
  Download,
  Copy,
  Check,
  Smartphone,
  Monitor,
  QrCode,
  Plus,
  Trash2,
  Tag,
  AlertTriangle,
  Share2,
  MoreVertical,
  PlusSquare,
  Key,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";
import QRCode from "react-qr-code";

interface SettingsProps {
  user: UserProfile;
  onLogout: () => void;
  onDataChanged: () => void; // Trigger reload of subs
}

const Settings: React.FC<SettingsProps> = ({
  user,
  onLogout,
  onDataChanged,
}) => {
  const [transferCode, setTransferCode] = useState("");
  const [importCode, setImportCode] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  const [importStatus, setImportStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  // API Key State
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [keySaved, setKeySaved] = useState(false);

  // Categories State
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    loadCategories();
    // Load API Key
    const storedKey = localStorage.getItem("gemini_api_key");
    if (storedKey) setApiKey(storedKey);
  }, [user]);

  const loadCategories = () => {
    const cats = StorageService.getUserCategories(user.email);
    setCategories(cats);
  };

  const handleSaveKey = () => {
    localStorage.setItem("gemini_api_key", apiKey.trim());
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 2000);
  };

  const handleGenerateCode = () => {
    const code = StorageService.exportData(user.email);
    setTransferCode(code);
    setCopySuccess(false);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(transferCode);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleShareCode = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "SubTrack Backup Code",
          text: transferCode,
        });
      } catch (err) {
        console.log("Share cancelled");
      }
    } else {
      alert("Sharing is not supported on this browser. Please use Copy Text.");
    }
  };

  const handleImport = () => {
    if (!importCode) return;
    const success = StorageService.importData(user.email, importCode);
    if (success) {
      setImportStatus("success");
      onDataChanged(); // Refresh app data
      loadCategories(); // Refresh categories
      setImportCode("");
    } else {
      setImportStatus("error");
    }
    setTimeout(() => setImportStatus("idle"), 3000);
  };

  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) return;

    const updated = [...categories, newCategory.trim()];
    setCategories(updated);
    StorageService.saveUserCategories(user.email, updated);
    setNewCategory("");
  };

  const handleDeleteCategory = (catToDelete: string) => {
    const updated = categories.filter((c) => c !== catToDelete);
    setCategories(updated);
    StorageService.saveUserCategories(user.email, updated);
  };

  // Safe limit for standard QR code scannability on screens
  const QR_SAFE_LIMIT = 600;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="text-3xl font-bold text-slate-900">Settings</h1>

      {/* Profile Card */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 capitalize">
              {user.name}
            </h2>
            <p className="text-slate-500">{user.email}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center space-x-2 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors"
        >
          <LogOut size={18} />
          <span>Log Out</span>
        </button>
      </div>

      {/* AI Configuration Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Key size={100} />
        </div>
        <div className="flex items-center space-x-3 mb-4 text-slate-800 relative z-10">
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
            <Key size={20} />
          </div>
          <div>
            <h3 className="font-bold text-lg">AI Configuration</h3>
            <p className="text-xs text-slate-500">
              Required for Chat, Analysis & Search
            </p>
          </div>
        </div>

        <div className="space-y-4 relative z-10">
          <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-xs text-amber-800">
            To use the AI features on this device, you need a Google Gemini API
            Key.
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="underline font-bold ml-1"
            >
              Get one here (Free)
            </a>
            .
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste your API Key here (AIza...)"
                className="w-full p-3 pr-10 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 font-mono text-sm"
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <button
              onClick={handleSaveKey}
              className={`px-6 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2 ${
                keySaved
                  ? "bg-green-600 text-white"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              {keySaved ? <Check size={18} /> : <Save size={18} />}
              <span>{keySaved ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Categories Management */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center space-x-3 mb-4 text-slate-800">
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
            <Tag size={20} />
          </div>
          <h3 className="font-bold text-lg">Manage Categories</h3>
        </div>

        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New Category Name (e.g. Gym)"
              className="flex-1 p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
              onKeyDown={(e) => e.key === "Enter" && handleAddCategory()}
            />
            <button
              onClick={handleAddCategory}
              disabled={!newCategory.trim()}
              className="bg-purple-600 text-white px-4 rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <div
                key={cat}
                className="flex items-center bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full text-sm"
              >
                <span className="mr-2">{cat}</span>
                <button
                  onClick={() => handleDeleteCategory(cat)}
                  className="text-slate-400 hover:text-red-500"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Install App Guide */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center space-x-3 mb-4 text-slate-800">
          <div className="p-2 bg-pink-50 text-pink-600 rounded-lg">
            <Smartphone size={20} />
          </div>
          <h3 className="font-bold text-lg">Install on your Phone</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-2 flex items-center">
              <span className="text-xl mr-2">🍎</span> iOS (iPhone / iPad)
            </h4>
            <ol className="list-decimal ml-5 text-sm text-slate-600 space-y-2">
              <li>
                Tap the <strong>Share</strong> button{" "}
                <Share2 size={14} className="inline mx-1 text-blue-500" /> in
                Safari.
              </li>
              <li>Scroll down the options list.</li>
              <li>
                Tap <strong>Add to Home Screen</strong>{" "}
                <PlusSquare size={14} className="inline mx-1" />.
              </li>
            </ol>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-2 flex items-center">
              <span className="text-xl mr-2">🤖</span> Android (Chrome)
            </h4>
            <ol className="list-decimal ml-5 text-sm text-slate-600 space-y-2">
              <li>
                Tap the <strong>Menu</strong> (three dots{" "}
                <MoreVertical size={14} className="inline" />) in Chrome.
              </li>
              <li>
                Tap <strong>Install App</strong> or{" "}
                <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Confirm by tapping <strong>Install</strong>.
              </li>
            </ol>
          </div>
        </div>
      </div>

      {/* Data Sync Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export / Transfer Out */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-4 text-slate-800">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Upload size={20} />
            </div>
            <h3 className="font-bold text-lg">Transfer Data</h3>
          </div>
          <p className="text-sm text-slate-500 mb-4">
            Create a backup to sync with another device.
          </p>

          {!transferCode ? (
            <button
              onClick={handleGenerateCode}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
            >
              Generate Backup Code
            </button>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-center p-4 bg-white border border-slate-100 rounded-xl min-h-[160px] items-center">
                {transferCode.length < QR_SAFE_LIMIT ? (
                  <div
                    style={{
                      height: "auto",
                      margin: "0 auto",
                      maxWidth: 256,
                      width: "100%",
                    }}
                  >
                    <QRCode
                      size={256}
                      style={{
                        height: "auto",
                        maxWidth: "100%",
                        width: "100%",
                      }}
                      value={transferCode}
                      level="L"
                      bgColor="#FFFFFF"
                      fgColor="#000000"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center p-4 text-slate-500">
                    <AlertTriangle className="text-amber-500 mb-3" size={40} />
                    <span className="text-base font-semibold text-slate-700">
                      Data too large for QR
                    </span>
                    <span className="text-sm text-slate-400 mt-2 max-w-xs">
                      Use "Share" or "Copy" below to send the code to your other
                      device.
                    </span>
                  </div>
                )}
              </div>
              <p className="text-xs text-center text-slate-400">
                {transferCode.length < QR_SAFE_LIMIT
                  ? "Scan with phone OR share text"
                  : "Share this code to your other device"}
              </p>

              <textarea
                readOnly
                value={transferCode}
                className="w-full h-20 p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl resize-none focus:outline-none"
              />

              <div className="flex space-x-2">
                <button
                  onClick={handleCopyCode}
                  className={`flex-1 py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2 ${
                    copySuccess
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {copySuccess ? <Check size={18} /> : <Copy size={18} />}
                  <span>{copySuccess ? "Copied" : "Copy"}</span>
                </button>

                {typeof navigator.share === "function" && (
                  <button
                    onClick={handleShareCode}
                    className="flex-1 py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2 bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <Share2 size={18} />
                    <span>Share App...</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Import / Transfer In */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-4 text-slate-800">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Download size={20} />
            </div>
            <h3 className="font-bold text-lg">Import Data</h3>
          </div>
          <p className="text-sm text-slate-500 mb-4">
            Paste the code here to load your subscriptions.
          </p>

          <div className="space-y-3">
            <textarea
              value={importCode}
              onChange={(e) => setImportCode(e.target.value)}
              placeholder="Paste code starting with eyJ..."
              className="w-full h-32 p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl resize-none focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <button
              onClick={handleImport}
              disabled={!importCode}
              className={`w-full py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2 ${
                importStatus === "success"
                  ? "bg-emerald-600 text-white"
                  : importStatus === "error"
                  ? "bg-red-600 text-white"
                  : "bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              }`}
            >
              {importStatus === "success" ? (
                <>
                  <Check size={18} />
                  <span>Import Successful!</span>
                </>
              ) : importStatus === "error" ? (
                <span>Invalid Code</span>
              ) : (
                <span>Import Data</span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start space-x-3">
        <Monitor className="text-blue-600 mt-0.5" size={20} />
        <div className="flex-1">
          <h4 className="font-semibold text-blue-900 text-sm">How to Sync</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <div>
              <p className="text-xs font-bold text-blue-800 uppercase mb-1">
                PC ➔ Mobile
              </p>
              <ol className="list-decimal ml-4 text-xs text-blue-800 space-y-1">
                <li>Generate code on PC.</li>
                <li>Scan QR with your phone camera.</li>
                <li>Paste into the Import box on phone.</li>
              </ol>
            </div>
            <div>
              <p className="text-xs font-bold text-blue-800 uppercase mb-1">
                Mobile ➔ PC
              </p>
              <ol className="list-decimal ml-4 text-xs text-blue-800 space-y-1">
                <li>Generate code on Mobile.</li>
                <li>
                  Click <strong>"Share App..."</strong>.
                </li>
                <li>Send to yourself (Email/WhatsApp Web).</li>
                <li>Open on PC, copy text, and paste here.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
