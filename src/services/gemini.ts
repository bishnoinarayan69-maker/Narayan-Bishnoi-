import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeSkin(age: string, imageBase64: string) {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are a professional dermatologist and skincare expert. 
    User Age: ${age}
    
    Based on the provided image of the user's skin and their age, please provide a detailed analysis in English.
    
    Include the following sections:
    1. **Skin Analysis**: What do you see? (Skin type, issues like acne, aging, pigmentation, etc.)
    2. **Recommended Skincare/Medicine**: Suggest suitable products or treatments (e.g., cleansers, moisturizers, sunscreens, or specific active ingredients). 
       *Disclaimer: Mention that these are suggestions and they should consult a real doctor before using any prescription medicine.*
    3. **Daily Exercises**: Suggest 3-4 facial exercises or lifestyle habits for better skin health.
    4. **General Tips**: Diet, hydration, and sleep advice.
    
    Please use a professional yet encouraging tone. Use Markdown for formatting.
  `;

  const imagePart = {
    inlineData: {
      mimeType: "image/jpeg",
      data: imageBase64.split(",")[1], // Remove the data:image/jpeg;base64, part
    },
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: [{ parts: [{ text: prompt }, imagePart] }],
    });

    return response.text;
  } catch (error) {
    console.error("Error analyzing skin:", error);
    throw new Error("Skin analysis failed. Please try again.");
  }
}
