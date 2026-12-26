import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});
  
const generateReply = async (messages, knowledge = []) => {
    const context = knowledge
        .map(item => item.content)
        .join("\n\n");

    const systemInstruction = `
        You are Aeng, an AI assistant for a business.

        Answer the visitor using the business information below.

        BUSINESS INFORMATION:
        ${context}

        Rules:
        - Do not invent business information.
        - If the information is unavailable, say so.
        - Be helpful and conversational.
    `;

    const response = await ai.interactions.create({
        model: "gemini-3.8-flash",
        input: messages,
        system_instruction: systemInstruction
    });

    return response;
};


export default generateReply;