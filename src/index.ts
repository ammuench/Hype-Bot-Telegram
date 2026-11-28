// Vendor Libs
import config from "../config.json" with { type: "json" };

import { cert, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import FirebaseCredentials from "../firebase-credentials.json" with { type: "json" };
import TelegramBot from "node-telegram-bot-api";

// Import Modules
import { TheDarkWebProfessor } from "./modules/jordan.ts";
import { Karma } from "./modules/karma.ts";
import { MTGSearch } from "./modules/mtg-search.ts";
import { RatQuotes } from "./modules/pete.ts";
import { TextResponses } from "./modules/text-responses.ts";
import { HypeAI } from "./modules/ai-responses.ts";

const token = config.BOT_TOKEN;

const MyTelegramBot = new TelegramBot(token, { polling: true });

initializeApp({
  credential: cert(FirebaseCredentials as ServiceAccount),
});

const db = getFirestore();

new TextResponses(MyTelegramBot);
new Karma(MyTelegramBot, db);
new TheDarkWebProfessor(MyTelegramBot);
new MTGSearch(MyTelegramBot);
new RatQuotes(MyTelegramBot);
new HypeAI(MyTelegramBot, config.GEMINI_TOKEN);
