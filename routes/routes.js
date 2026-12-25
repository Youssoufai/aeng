import express from "express";
export const chatRoute = express.Router();
import generateReply from "../services/gemini.js";
import { randomUUID } from "node:crypto";
const conversations = new Map();


const chatRouteFunction = async(req,res) => {
  try {
    const { message } = req.body;
    let { conversationId } = req.body;

      if(typeof message !== "string"){
      return res.status(400).json({
          "success": false,
          "reply": "Message is not a string. Please try again."
        })
      }


    
      if (message.trim() === "") {
        return res.status(400).json({
          "success": false,
          "reply": "Message is empty. Please try again."
        })
      }

if (
    conversationId !== undefined &&
    (typeof conversationId !== "string" || conversationId.trim() === "")
) {
    // Return a 400 response

   return res.status(400).json({
      success: false,
      "reply": "Not valid conversationId"
    })
}

if(!conversationId){
  conversationId = randomUUID();
}

// Normalized
if (conversationId !== undefined) {
  conversationId = conversationId.trim();
}


let conversation = conversations.get(conversationId);

if (!conversation) {
    conversation = {
        previousInteractionId: null
    };

    conversations.set(conversationId, conversation);
}

const { reply, interactionId } = await generateReply(
    message,
    conversation.previousInteractionId
);

conversation.previousInteractionId = interactionId;


      console.log(message, conversationId);


      return res.json({
          success: true,
          conversationId: conversationId,
          reply: reply
      });



  } catch (error) {
      res.status(500).json({
          "success": false,
          "error": error.message
      });
  }
}


chatRoute.post("/api/chat", chatRouteFunction);

