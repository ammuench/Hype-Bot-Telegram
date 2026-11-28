// Vendor Libs
import config from "../config.json" with { type: "json" };

import Firebase from "firebase-admin";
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

Firebase.initializeApp({
  credential: Firebase.credential.cert(
    FirebaseCredentials as Firebase.ServiceAccount
  ),
});

const db = Firebase.firestore();

new TextResponses(MyTelegramBot);
new Karma(MyTelegramBot, db);
new TheDarkWebProfessor(MyTelegramBot);
new MTGSearch(MyTelegramBot);
new RatQuotes(MyTelegramBot);
new HypeAI(MyTelegramBot, config.GEMINI_TOKEN);
