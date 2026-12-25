import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});
  
const generateReply = async( message, interactionId )=>{


    const response = await ai.interactions.create({
        model: "gemini-3.8-flash",
        input: message,
        ...(interactionId && {
            previous_interaction_id: interactionId
        })
    });
  
    return {
        reply: response.output_text,
        interactionId: response.id
    };

}


export default generateReply;