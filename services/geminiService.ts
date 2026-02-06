
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { WGEARecord } from "../types";

export interface AttachmentData {
  mimeType: string;
  data: string; // Base64
  name?: string;
}

export interface GeminiResult {
  text: string;
  sources?: { uri: string; title: string }[];
}

export const getGeminiResponse = async (
  prompt: string, 
  records: WGEARecord[],
  language: 'TH' | 'EN',
  attachment?: AttachmentData,
  trainingDocUrl?: string
): Promise<GeminiResult> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY_MISSING");
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const recordsContext = records.map(r => 
      `- ${r.department}: ${r.description} (งบประมาณ: ${r.amount.toLocaleString()} บาท, สถานะ: ${r.status}, หมวดหมู่: ${r.category})`
    ).join('\n');
    
    const docRef = trainingDocUrl ? `\nลิงก์ฐานความรู้หลักที่ต้องใช้สืบค้น (Google Doc/Web): ${trainingDocUrl}` : '';

    const systemInstruction = `
      คุณคือระบบสืบค้นข้อมูลอัจฉริยะของ INTOSAI WGEA (สตง.)
      
      หน้าที่ของคุณ:
      1. ตอบคำถามโดยเน้นข้อมูลจาก "ข้อมูลโครงการ" และ "ลิงก์ฐานความรู้หลัก" ที่ให้ไว้เป็นหลัก
      2. หากมีการให้ลิงก์ฐานความรู้ (URL) คุณต้องใช้เครื่องมือ Google Search เพื่อเข้าถึงข้อมูลในลิงก์นั้นและนำเนื้อหามาสรุปตอบให้ผู้ใช้
      3. หากข้อมูลในโครงการหรือในลิงก์ไม่มีคำตอบ ให้แจ้งว่าไม่พบข้อมูลในฐานความรู้ของ WGEA
      4. ตอบในรูปแบบที่กระชับ เป็นทางการ และถูกต้องตามข้อเท็จจริง
      5. ภาษาที่ใช้ตอบ: ${language === 'TH' ? 'ไทย' : 'English'}
      
      บริบทข้อมูลโครงการ (Local Context):
      ${recordsContext}
      ${docRef}
    `;

    let parts: any[] = [{ text: prompt || "สวัสดี" }];
    
    if (attachment) {
      parts.push({
        inlineData: {
          mimeType: attachment.mimeType,
          data: attachment.data,
        },
      });
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // ใช้ Gemini 3 Pro ที่รองรับการค้นหา
      contents: [{ parts }],
      config: {
        systemInstruction,
        temperature: 0.2,
        tools: [{ googleSearch: {} }], // เปิดใช้งาน Google Search เพื่อให้อ่านลิงก์ได้
      },
    });

    const text = response.text || (language === 'TH' ? 'ไม่พบข้อมูลในฐานความรู้' : 'Information not found in knowledge base.');
    
    // ดึงข้อมูลแหล่งอ้างอิงจาก Grounding Metadata
    const sources: { uri: string; title: string }[] = [];
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (groundingChunks) {
      groundingChunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri) {
          sources.push({
            uri: chunk.web.uri,
            title: chunk.web.title || chunk.web.uri
          });
        }
      });
    }
    
    return { text, sources };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return { 
      text: language === 'TH' 
        ? "เกิดข้อผิดพลาดในการเชื่อมต่อกับระบบ AI" 
        : "AI Connection error." 
    };
  }
};
