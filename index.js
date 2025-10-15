import admin from "firebase-admin";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

// Load Firebase credentials
admin.initializeApp({
  credential: admin.credential.applicationDefault(),
});

const db = admin.firestore();
const messagesRef = db.collection("messages");

// Example moderation API (replace with your own or a public one)
const MODERATION_API_URL = "https://api.moderatecontent.com/moderate/";
const MODERATION_API_KEY = process.env.MODERATION_API_KEY;

// Simple check function
async function isBadMessage(text) {
  try {
    const res = await axios.get(MODERATION_API_URL, {
      params: {
        key: MODERATION_API_KEY,
        text,
      },
    });

    // Adjust depending on API you use
    if (res.data.rating === "adult" || res.data.rating === "r") {
      return true;
    }
  } catch (error) {
    console.error("Error checking moderation:", error.message);
  }
  return false;
}

// Watch for new messages
messagesRef.onSnapshot(async (snapshot) => {
  snapshot.docChanges().forEach(async (change) => {
    if (change.type === "added") {
      const doc = change.doc;
      const text = doc.data().text || "";

      console.log("🟢 New message:", text);

      if (await isBadMessage(text)) {
        console.log("⚠️  Inappropriate message detected, deleting...");
        await doc.ref.delete();
      } else {
        console.log("✅ Message is clean.");
      }
    }
  });
});

console.log("🚀 Moderation service is running...");
