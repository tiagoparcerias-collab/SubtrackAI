export interface Subscription {
  id: string;
  name: string;
  price: number;
  currency: string;
  billingCycle: "monthly" | "yearly" | "weekly";
  nextPaymentDate: string; // ISO Date string
  category: string;
  description?: string;
  logoUrl?: string; // Optional URL for logo
  email?: string; // Account email associated with subscription
}

export interface SpendingData {
  category: string;
  amount: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
}

export interface GroundingMetadata {
  web?: {
    uri: string;
    title: string;
  };
}

export interface UserProfile {
  email: string;
  name: string;
  joinedDate: string;
}
