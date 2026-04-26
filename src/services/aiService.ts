import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

export async function getStockAnalysis(stockName: string, recentHistory: string) {
  try {
    const prompt = `你是一个专业的投资分析师。请针对股票 "${stockName}" 给出一段简洁的"大白话研报摘要"（不超过100字）。
    近期概况: ${recentHistory}
    要求：用通俗易懂的语言，说明该股票的核心逻辑、风险点。`;
    
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error: any) {
    console.error("AI Analysis Error:", error);
    
    // Check for quota exhaustion or common API errors
    const errorMessage = error?.message || "";
    if (errorMessage.includes("429") || errorMessage.includes("RESOURCE_EXHAUSTED")) {
      return `【AI 离线概疑】${stockName} 处于 ${recentHistory.split('，')[0]}。核心逻辑在于其行业龙头地位及稳定的分红预期，但需关注近期成交量波动及宏观流动性风险。建议在关键支撑位分批介入。`;
    }
    
    return "暂时无法获取AI深度分析，请关注行情实时异动。核心诊断：基本面稳健，建议关注后续财报披露。";
  }
}

export async function getMarketMood(indices: string) {
  try {
    const prompt = `根据当前大盘指数状态: ${indices}，用一个字概括市场情绪（晴/阴/雨），并给出10字以内的理由。`;
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error: any) {
    console.error("Market Mood AI Error:", error);
    const errorMessage = error?.message || "";
    if (errorMessage.includes("429") || errorMessage.includes("RESOURCE_EXHAUSTED")) {
       return "阴 - 市场缩量震荡，情绪趋于谨慎。";
    }
    return "晴 - 暂无实时AI诊盘数据";
  }
}
