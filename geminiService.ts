
import { GoogleGenAI, Type } from "@google/genai";
import { VitalResponse } from "./types";

const SYSTEM_INSTRUCTION = `You are a specialized rPPG (remote Photoplethysmography) assistant. 
Observe the micro-fluctuations in skin color and chest movement in the provided images. 
Provide real-time estimates for: Heart Rate (BPM), SpO2 (%), and Respiratory Rate (RR). 
Respond ONLY in structured JSON format. 
If the lighting is too dark or the face is not visible, return: {"error": "low_light"}.`;

export async function analyzeVitalSigns(base64Image: string): Promise<VitalResponse> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: "Analyze this frame for vital signs (HR, SpO2, RR) based on rPPG principles." },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image
              }
            }
          ]
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hr: { type: Type.NUMBER, description: "Heart Rate in BPM" },
            spo2: { type: Type.NUMBER, description: "Oxygen Saturation in %" },
            rr: { type: Type.NUMBER, description: "Respiratory Rate in breaths per minute" },
            error: { type: Type.STRING, description: "Error code if analysis fails" }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");
    return JSON.parse(text) as VitalResponse;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { error: 'unknown' };
  }
}
