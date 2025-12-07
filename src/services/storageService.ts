import { Subscription, UserProfile } from "../types";

// Helper to simulate a delay for "network" feel
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const DEFAULT_CATEGORIES = [
  "Entertainment",
  "Utilities",
  "Software",
  "Insurance",
  "Other",
];

// Minification helpers to reduce QR code size
const minifyData = (subs: Subscription[], cats: string[]) => {
  // Format: [version, [subs_arrays], [categories]]
  // Sub Array: [name, price, currency, cycle, date, category, email]
  const minifiedSubs = subs.map((s) => [
    s.name,
    s.price,
    s.currency,
    s.billingCycle,
    s.nextPaymentDate,
    s.category,
    s.email || "",
  ]);
  return [1, minifiedSubs, cats];
};

const unminifyData = (
  data: any[]
): { subs: Subscription[]; cats: string[] } => {
  const version = data[0];
  if (version === 1) {
    const minSubs = data[1] as any[];
    const cats = data[2] as string[];

    const subs: Subscription[] = minSubs.map((row) => ({
      id: Math.random().toString(36).substr(2, 9), // Generate new IDs on import
      name: row[0],
      price: row[1],
      currency: row[2],
      billingCycle: row[3],
      nextPaymentDate: row[4],
      category: row[5],
      email: row[6] || undefined,
    }));

    return { subs, cats };
  }
  return { subs: [], cats: [] };
};

export const StorageService = {
  // Get current user from session
  getCurrentUser: (): UserProfile | null => {
    const stored = localStorage.getItem("subtrack_current_user");
    return stored ? JSON.parse(stored) : null;
  },

  // Login (sets current user)
  login: async (email: string): Promise<UserProfile> => {
    await delay(600); // Fake network delay
    const user: UserProfile = {
      email,
      name: email.split("@")[0], // Generate simple name from email
      joinedDate: new Date().toISOString(),
    };
    localStorage.setItem("subtrack_current_user", JSON.stringify(user));
    return user;
  },

  // Logout
  logout: async () => {
    await delay(300);
    localStorage.removeItem("subtrack_current_user");
  },

  // Get Data for specific user
  // Returns NULL if the user has never saved data (new user)
  // Returns [] if the user has saved an empty list (cleared all data)
  getUserSubscriptions: (email: string): Subscription[] | null => {
    const key = `subtrack_data_${email}`;
    const data = localStorage.getItem(key);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  },

  // Save Data for specific user
  saveUserSubscriptions: (email: string, subs: Subscription[]) => {
    const key = `subtrack_data_${email}`;
    localStorage.setItem(key, JSON.stringify(subs));
  },

  // Get Categories for specific user
  getUserCategories: (email: string): string[] => {
    const key = `subtrack_categories_${email}`;
    const data = localStorage.getItem(key);
    if (data) {
      return JSON.parse(data);
    }
    return DEFAULT_CATEGORIES;
  },

  // Save Categories for specific user
  saveUserCategories: (email: string, categories: string[]) => {
    const key = `subtrack_categories_${email}`;
    localStorage.setItem(key, JSON.stringify(categories));
  },

  // Export Data (for sync)
  exportData: (email: string): string => {
    // We fetch whatever is currently in storage
    // NOTE: This assumes the app state has been saved to storage before export called
    const key = `subtrack_data_${email}`;
    const rawData = localStorage.getItem(key);
    const subs = rawData ? JSON.parse(rawData) : [];

    const categories = StorageService.getUserCategories(email);

    // Use Minified format for QR codes
    const minified = minifyData(subs, categories);

    // Base64 encode the minified JSON
    return btoa(JSON.stringify(minified));
  },

  // Import Data (for sync)
  importData: (email: string, code: string): boolean => {
    try {
      const jsonStr = atob(code);
      const payload = JSON.parse(jsonStr);

      let subsToSave: Subscription[] = [];
      let catsToSave: string[] = [];

      // Check if it's the new minified format (Array) or old object format
      if (Array.isArray(payload) && typeof payload[0] === "number") {
        const { subs, cats } = unminifyData(payload);
        subsToSave = subs;
        catsToSave = cats;
      }
      // Handle Legacy Object format (from previous versions)
      else if (payload.subscriptions) {
        subsToSave = payload.subscriptions;
        catsToSave = payload.categories || DEFAULT_CATEGORIES;
      }
      // Handle Legacy Array format
      else if (Array.isArray(payload)) {
        subsToSave = payload;
        catsToSave = DEFAULT_CATEGORIES;
      }

      StorageService.saveUserSubscriptions(email, subsToSave);
      StorageService.saveUserCategories(email, catsToSave);
      return true;
    } catch (e) {
      console.error("Import failed", e);
      return false;
    }
  },
};
