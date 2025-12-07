import { GoogleGenAI, Type, Schema } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Schema for structured safety check response
const safetySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    isSafe: {
      type: Type.BOOLEAN,
      description: "Whether the content is safe to post.",
    },
    reason: {
      type: Type.STRING,
      description: "The reason if unsafe (e.g., 'Includes PII', 'Dating intent', 'Harassment'). If safe, can be empty or 'Safe'.",
    },
  },
  required: ["isSafe", "reason"],
};

export const checkContentSafety = async (text: string, context: 'message' | 'post'): Promise<{ isSafe: boolean; reason: string }> => {
  if (!apiKey) {
    console.warn("API Key is missing. Skipping AI check (dev mode).");
    return { isSafe: true, reason: "Dev mode bypass" };
  }

  try {
    const systemInstruction = `
      You are a content moderator for a high school study partner app called "Benkyo Time".
      Your goal is to ensure safety for minors.
      
      Strictly flag content that includes:
      1. Personally Identifiable Information (PII) like phone numbers, addresses, LINE IDs, email addresses.
      2. Dating, romance, or "meeting up" solicitations not related to studying.
      3. Harassment, bullying, or offensive language.
      4. Sexual content.

      Context: ${context === 'message' ? 'Direct Message' : 'Public Community Post'}

      Return JSON.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Check this text: "${text}"`,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: safetySchema,
        temperature: 0.1, // Low temperature for consistent moderation
      },
    });

    if (response.text) {
      const result = JSON.parse(response.text);
      return {
        isSafe: result.isSafe,
        reason: result.reason || "Unspecified safety violation",
      };
    }
    
    return { isSafe: false, reason: "AI verification failed" };

  } catch (error) {
    console.error("Gemini Safety Check Error:", error);
    // In a real app, you might default to block or allow depending on policy.
    // For demo, we default to block if error to show safety.
    return { isSafe: false, reason: "AI service unavailable" };
  }
};
