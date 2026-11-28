// Vendor Libs

import { cert, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import TelegramBot from "node-telegram-bot-api";

// Import Modules
import { TheDarkWebProfessor } from "./modules/jordan.ts";
import { Karma } from "./modules/karma.ts";
import { MTGSearch } from "./modules/mtg-search.ts";
import { RatQuotes } from "./modules/pete.ts";
import { TextResponses } from "./modules/text-responses.ts";
import { HypeAI } from "./modules/ai-responses.ts";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value)
    throw new Error(`Missing required env var ${name} (see .env.example)`);
  return value;
}

const token = requireEnv("BOT_TOKEN");
const geminiToken = requireEnv("GEMINI_TOKEN");
const serviceAccount = JSON.parse(
  Buffer.from(requireEnv("FIREBASE_SERVICE_ACCOUNT"), "base64").toString("utf8")
) as ServiceAccount;

const MyTelegramBot = new TelegramBot(token, { polling: true });

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

new TextResponses(MyTelegramBot);
new Karma(MyTelegramBot, db);
new TheDarkWebProfessor(MyTelegramBot);
new MTGSearch(MyTelegramBot);
new RatQuotes(MyTelegramBot);
new HypeAI(MyTelegramBot, geminiToken);

const me = await MyTelegramBot.getMe();
console.log(
  `✅ HypeBot online as @${me.username} (${new Date().toISOString()})`
);
