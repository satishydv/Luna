
import { GoogleGenerativeAI } from "@google/generative-ai";

// Use an environment variable for the API key.
// Ensure you have a .env file with EXPO_PUBLIC_GEMINI_API_KEY=your_key_here
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || ""; 
const genAI = new GoogleGenerativeAI(API_KEY);

// Based on your available models list, 'gemini-2.0-flash' is available and very capable.
// Using 'gemini-2.0-flash' instead of 'gemini-1.5-flash-latest' to match your environment.
const MODEL_NAME = "gemini-2.0-flash";

// Helper to check available models (run once in dev console)
export const logAvailableModels = async () => {
  if (!API_KEY) return;
  try {
    // Attempting to list models to see exactly what this API key can access
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
    const data = await response.json();
    console.log("Luna Available Models:", data.models?.map((m: any) => m.name));
  } catch (e) {
    console.error("Could not list models:", e);
  }
};

export const getCycleInsight = async (symptoms: string[], day: number) => {
  if (!API_KEY) return "Luna: Please add your Gemini API key to the .env file.";
  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME }, { apiVersion: 'v1beta' });
    const prompt = `I am on day ${day} of my menstrual cycle. I am feeling: ${symptoms.join(', ')}. Provide a short, supportive medical insight (max 2 sentences).`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    // If it still fails, we'll log the available models to the console to help the user identify the right one
    logAvailableModels();
    return "Insights are temporarily unavailable. Please check your connection or API key.";
  }
};

export const generateMonthlyReportInsight = async (data: { avgCycle: number, topSymptoms: string[], daysLogged: number }) => {
  if (!API_KEY) return "Luna report requires an API key to analyze your data.";
  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME }, { apiVersion: 'v1beta' });
    const prompt = `Generate a monthly health summary for a menstrual tracker. 
    Context: Average cycle is ${data.avgCycle} days. Top symptoms this month: ${data.topSymptoms.join(', ')}. 
    User logged data for ${data.daysLogged} days. 
    Provide a professional, empowering, and medical-context summary (max 3 sentences). 
    Focus on hormonal balance and wellness suggestions.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    return "Luna analysis: Your cycle shows regular patterns. Focus on hydration and rest during your luteal phase to manage common symptoms.";
  }
};

export const getChatResponse = async (query: string) => {
  if (!API_KEY) return "I'm Luna, your health assistant. Please configure my API key in the .env file to start chatting!";
  try {
    const model = genAI.getGenerativeModel({ 
      model: MODEL_NAME,
      systemInstruction: "You are Luna, a compassionate women's health AI. Provide accurate, helpful, and concise information about menstrual health, cycles, and symptoms. Do not provide medical diagnoses, always suggest professional advice for serious concerns.",
    }, { apiVersion: 'v1beta' });
    
    // For a more interactive feel, we can use startChat, but generateContent with systemInstruction works too.
    const result = await model.generateContent(query);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Chat Error:", error);
    // If v1beta also fails with 404, we'll suggest checking regional availability
    return "Luna is currently having trouble connecting. Please ensure your API key is valid and available in your region.";
  }
};

export const predictFutureSymptoms = async (pastLogs: any[], cycleDay: number) => {
  if (!API_KEY) return "Forecast: Connect to Luna Intelligence for proactive health predictions.";
  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME }, { apiVersion: 'v1beta' });
    const prompt = `Analyze these past menstrual cycle logs: ${pastLogs.length > 0 ? JSON.stringify(pastLogs) : "No previous logs yet"}. 
    The user is currently on day ${cycleDay}. 
    Predict likely symptoms for the next 3-5 days. 
    Provide a short, proactive forecast (max 2 sentences) starting with "Forecast:".`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    return "Forecast: Your body is entering a new phase. Stay hydrated and prioritize rest to maintain hormonal balance.";
  }
};

