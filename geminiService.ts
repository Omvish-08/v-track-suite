
import { GoogleGenAI } from "@google/genai";
import { Vehicle, Alert, ReviewEntry } from "../types";

const getAi = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using gemini-3-pro-preview for complex pattern synthesis and operational directive generation
export const analyzeFleetStatus = async (vehicles: Vehicle[], alerts: Alert[], reviews: ReviewEntry[]) => {
  const ai = getAi();
  
  const prompt = `
    ACT AS: VTTDS Intelligence Core (Classified).
    
    TELEMETRY: ${JSON.stringify(vehicles.map(v => ({ plate: v.plate, speed: v.speed, coords: v.coords })))}
    INCIDENTS: ${JSON.stringify(alerts.map(a => ({ type: a.type, level: a.level })))}
    FIELD_REPORTS: ${JSON.stringify(reviews.map(r => ({ text: r.comment })))}
    
    BRIEFING REQUIREMENTS:
    1. Identify high-risk telemetry patterns.
    2. Correlate field reports with active alerts.
    3. List 3 immediate operational directives.
    
    TONE: Highly professional, technical, authoritative.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        temperature: 0.1,
      },
    });
    // Accessing .text property directly as per library guidelines
    return response.text || "NO_SYNTHESIS_GENERATED";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "NEURAL_LINK_STALLED: Check secure channel integrity.";
  }
};

// Using gemini-3-pro-preview for advanced threat classification based on trajectory history
export const predictThreat = async (vehicle: Vehicle) => {
  const ai = getAi();
  const prompt = `Classify threat for asset ${vehicle.plate}. Speed: ${vehicle.speed}. Trajectory history: ${JSON.stringify(vehicle.history.slice(-5))}. 1 sentence response.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
    });
    // Accessing .text property directly as per library guidelines
    return response.text || "N/A";
  } catch (error) {
    return "THREAT_EVAL_FAILED";
  }
};
