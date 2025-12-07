import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Calendar as CalendarIcon,
  List,
  Plus,
  MessageSquare,
  FileText,
  Smartphone,
  Settings as SettingsIcon,
} from "lucide-react";
import { Subscription, UserProfile } from "./types";
import Dashboard from "./components/Dashboard";
import SubscriptionList from "./components/SubscriptionList";
import CalendarView from "./components/CalendarView";
import AddSubscriptionModal from "./components/AddSubscriptionModal";
import ChatAssistant from "./components/ChatAssistant";
import ThinkingAdvisor from "./components/ThinkingAdvisor";
import ImportModal from "./components/ImportModal";
import LoginScreen from "./components/LoginScreen";
import Settings from "./components/Settings";
import { StorageService } from "./services/storageService";

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "list" | "calendar" | "chat" | "settings"
  >("dashboard");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const currentUser = StorageService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      loadUserData(currentUser.email);
    }
    setIsAuthLoading(false);
  }, []);

  const loadUserData = (email: string) => {
    const data = StorageService.getUserSubscriptions(email);

    // If data is NULL, it means the user has NEVER saved data before (New User).
    // In this case, we seed with example data.
    if (data === null) {
      const seedData: Subscription[] = [
        {
          id: "1",
          name: "Example Netflix",
          price: 15.99,
          currency: "$",
          billingCycle: "monthly",
          nextPaymentDate: new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            15
          ).toISOString(),
          category: "Entertainment",
          email: email,
        },
      ];
      setSubscriptions(seedData);
      // We force save immediately for new users to initialize the DB.
      StorageService.saveUserSubscriptions(email, seedData);
    } else {
      // If data is [], it means the user deleted everything. We respect that.
      // If data has items, we load them.
      setSubscriptions(data);
    }
    // Mark data as loaded so the auto-save effect can start working
    setIsDataLoaded(true);
  };

  const handleLogin = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    loadUserData(loggedInUser.email);
    setActiveTab("dashboard");
  };

  const handleLogout = () => {
    StorageService.logout();
    setUser(null);
    setSubscriptions([]);
    setIsDataLoaded(false); // Reset load state
  };

  // Save to StorageService whenever subscriptions change
  // CRITICAL: We only save if isDataLoaded is true.
  // This prevents the empty [] initial state from overwriting real data on startup.
  useEffect(() => {
    if (user && isDataLoaded) {
      StorageService.saveUserSubscriptions(user.email, subscriptions);
    }
  }, [subscriptions, user, isDataLoaded]);

  const handleAddSubscription = (newSub: Omit<Subscription, "id">) => {
    if (editingSub) {
      setSubscriptions((prev) =>
        prev.map((sub) =>
          sub.id === editingSub.id ? { ...newSub, id: editingSub.id } : sub
        )
      );
      setEditingSub(null);
    } else {
      const sub: Subscription = {
        ...newSub,
        id: Math.random().toString(36).substr(2, 9),
      };
      setSubscriptions((prev) => [...prev, sub]);
    }
    setIsModalOpen(false);
  };

  const handleBulkImport = (
    importedSubs: Omit<Subscription, "id" | "nextPaymentDate">[]
  ) => {
    const today = new Date();
    const newSubs: Subscription[] = importedSubs.map((sub) => ({
      ...sub,
      id: Math.random().toString(36).substr(2, 9),
      nextPaymentDate: new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        today.getDate()
      ).toISOString(),
      email: user?.email, // Assign current user email to imported subs
    }));
    setSubscriptions((prev) => [...prev, ...newSubs]);
    setIsImportModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleEdit = (sub: Subscription) => {
    setEditingSub(sub);
    setIsModalOpen(true);
  };

  if (isAuthLoading) return null; // Or a loading spinner

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center space-x-2 text-blue-600">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
              S
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              SubTrack AI
            </span>
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold text-xs">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {user.name}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {user.email}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === "dashboard"
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab("list")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === "list"
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <List size={20} />
            <span>My Subscriptions</span>
          </button>

          <button
            onClick={() => setActiveTab("calendar")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === "calendar"
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <CalendarIcon size={20} />
            <span>Calendar</span>
          </button>

          <button
            onClick={() => setActiveTab("chat")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === "chat"
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <MessageSquare size={20} />
            <span>AI Assistant</span>
          </button>

          <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
            <button
              onClick={() => setIsImportModalOpen(true)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors text-slate-600 hover:bg-slate-50`}
            >
              <FileText size={20} />
              <span>Smart Import</span>
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                activeTab === "settings"
                  ? "bg-blue-50 text-blue-600 font-medium"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <SettingsIcon size={20} />
              <span>Settings & Sync</span>
            </button>
          </div>
        </nav>

        <div className="p-4">
          <button
            onClick={() => {
              setEditingSub(null);
              setIsModalOpen(true);
            }}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium shadow-lg shadow-blue-200 transition-all flex items-center justify-center space-x-2"
          >
            <Plus size={20} />
            <span>Add Subscription</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-6 md:p-10 max-w-7xl mx-auto w-full">
        {/* Mobile Header */}
        <div className="md:hidden flex justify-between items-center mb-6">
          <span className="text-lg font-bold">SubTrack AI</span>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("settings")}
              className="bg-white border border-slate-200 text-slate-600 p-2 rounded-lg"
            >
              <SettingsIcon size={20} />
            </button>
            <button
              onClick={() => {
                setEditingSub(null);
                setIsModalOpen(true);
              }}
              className="bg-blue-600 text-white p-2 rounded-lg"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="space-y-8 pb-20 md:pb-0">
          {activeTab === "dashboard" && (
            <>
              <div className="flex justify-between items-end">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">
                    Dashboard
                  </h1>
                  <p className="text-slate-500 mt-1">
                    Overview for {user.name}
                  </p>
                </div>
              </div>
              <ThinkingAdvisor subscriptions={subscriptions} />
              <Dashboard subscriptions={subscriptions} />
            </>
          )}

          {activeTab === "list" && (
            <>
              <h1 className="text-3xl font-bold text-slate-900 mb-6">
                Subscriptions
              </h1>
              <SubscriptionList
                subscriptions={subscriptions}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            </>
          )}

          {activeTab === "calendar" && (
            <>
              <h1 className="text-3xl font-bold text-slate-900 mb-6">
                Payment Calendar
              </h1>
              <CalendarView subscriptions={subscriptions} />
            </>
          )}

          {activeTab === "chat" && (
            <>
              <h1 className="text-3xl font-bold text-slate-900 mb-6">
                AI Assistant
              </h1>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <ChatAssistant />
                </div>
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <h4 className="font-semibold text-blue-800 mb-2">
                      Try asking:
                    </h4>
                    <ul className="text-sm text-blue-700 space-y-2">
                      <li>• How can I lower my streaming bills?</li>
                      <li>• Compare Netflix vs Hulu pricing.</li>
                      <li>• What is the average cost for gym memberships?</li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "settings" && (
            <Settings
              user={user}
              onLogout={handleLogout}
              onDataChanged={() => loadUserData(user.email)}
            />
          )}
        </div>
      </main>

      {/* Mobile Nav (Bottom) */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 flex justify-around p-3 z-20 pb-safe">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`p-2 rounded-lg ${
            activeTab === "dashboard"
              ? "text-blue-600 bg-blue-50"
              : "text-slate-500"
          }`}
        >
          <LayoutDashboard size={24} />
        </button>
        <button
          onClick={() => setActiveTab("list")}
          className={`p-2 rounded-lg ${
            activeTab === "list" ? "text-blue-600 bg-blue-50" : "text-slate-500"
          }`}
        >
          <List size={24} />
        </button>
        <button
          onClick={() => setActiveTab("calendar")}
          className={`p-2 rounded-lg ${
            activeTab === "calendar"
              ? "text-blue-600 bg-blue-50"
              : "text-slate-500"
          }`}
        >
          <CalendarIcon size={24} />
        </button>
        <button
          onClick={() => setActiveTab("chat")}
          className={`p-2 rounded-lg ${
            activeTab === "chat" ? "text-blue-600 bg-blue-50" : "text-slate-500"
          }`}
        >
          <MessageSquare size={24} />
        </button>
      </div>

      <AddSubscriptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddSubscription}
        editData={editingSub}
      />

      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleBulkImport}
      />
    </div>
  );
};

export default App;
