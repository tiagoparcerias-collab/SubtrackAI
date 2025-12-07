import { GoogleGenAI, Type } from "@google/genai";

// Helper to get fresh AI instance
// We prioritize the key saved in Settings (LocalStorage), then fallback to Env variable.
const getAI = () => {
  const localKey = localStorage.getItem("gemini_api_key");
  const apiKey = localKey || process.env.API_KEY;

  if (!apiKey) {
    throw new Error("No API Key found. Please add it in Settings.");
  }

  return new GoogleGenAI({ apiKey: apiKey });
};

// 1. Image Analysis (Extract subscription details) - Gemini 3 Pro
export const analyzeSubscriptionImage = async (
  base64Image: string,
  mimeType: string
) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `Analyze this image (invoice or subscription screenshot). Extract the following details in JSON format:
            - name (Service name)
            - price (Number only)
            - currency (Symbol or code)
            - date (Next payment date or invoice date in YYYY-MM-DD format)
            - frequency (Assume 'monthly' unless specified otherwise)
            - category (e.g., Entertainment, Utilities, Software)
            
            Return ONLY the JSON object.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            price: { type: Type.NUMBER },
            currency: { type: Type.STRING },
            date: { type: Type.STRING },
            frequency: { type: Type.STRING },
            category: { type: Type.STRING },
          },
        },
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw error;
  }
};

// 2. Text Analysis (Bank Statements / Google Pay) - Gemini 2.5 Flash
export const extractSubscriptionsFromText = async (text: string) => {
  try {
    const ai = getAI();
    // We use Flash here because it is much faster at processing large context windows (Ctrl+A dumps)
    // and less likely to hit the "Deadline expired" 503 error compared to Pro.

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are an expert data extractor. I have copied ALL the text (Ctrl+A) from a website like 'payments.google.com', a bank statement, or an email list.
      
      The input text is extremely messy. It contains navigation menus, footers, legal disclaimers, and random UI text.
      
      YOUR TASK:
      Scan through the noise and identify transactions that look like **Subscriptions** or **Recurring Services**.
      
      LOOK FOR:
      1. Known services: Netflix, Spotify, YouTube (Premium/Music), Google One, iCloud, Adobe, Amazon Prime, gym memberships, internet, utilities.
      2. Google Play entries: Look for "Google *ServiceName" or "Google Subscription".
      3. Patterns: A Date (e.g., "Oct 24"), followed nearby by a Name, followed by a Price.
      
      IGNORE:
      - Navigation text ("Home", "Settings", "Help").
      - One-time purchases (Uber rides, Food delivery, physical goods) UNLESS they explicitly say "Membership" or "Pass".
      
      For each found item, infer the details. If the currency is missing, guess based on context (default to '$').
      
      Input Text to Analyze:
      """
      ${text}
      """

      Return a JSON object with a property "subscriptions" containing an array of found items.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subscriptions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  currency: { type: Type.STRING },
                  billingCycle: { type: Type.STRING },
                  category: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });
    const result = JSON.parse(response.text || "{}");
    return result.subscriptions || [];
  } catch (error) {
    console.error("Error extracting from text:", error);
    throw error;
  }
};

// 3. Complex Financial Advice (Thinking Mode) - Gemini 3 Pro
export const getFinancialAdvice = async (subscriptions: any[]) => {
  try {
    const ai = getAI();
    const subList = subscriptions
      .map((s) => `${s.name}: ${s.currency}${s.price} (${s.billingCycle})`)
      .join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `I have the following subscriptions:\n${subList}\n\nAnalyze my spending. Are there potentially redundant services? What is my projected annual cost? Give me specific, actionable advice to save money. Be thorough.`,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }, // Max thinking for deep analysis
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error getting advice:", error);
    throw error;
  }
};

// 4. Search for Plans (Grounding) - Gemini 2.5 Flash
export const searchSubscriptionPrice = async (serviceName: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `What are the current subscription plans and prices for ${serviceName} in 2025?`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    return {
      text: response.text,
      groundingChunks:
        response.candidates?.[0]?.groundingMetadata?.groundingChunks,
    };
  } catch (error) {
    console.error("Error searching price:", error);
    throw error;
  }
};

// 5. Chat Assistant - Gemini 3 Pro
export const createChatSession = () => {
  const ai = getAI();
  return ai.chats.create({
    model: "gemini-3-pro-preview",
    config: {
      systemInstruction:
        "You are a helpful financial assistant named 'SubTrack Bot'. Help the user manage their subscriptions, understand costs, and find deals. Keep answers concise unless asked for details.",
    },
  });
};
