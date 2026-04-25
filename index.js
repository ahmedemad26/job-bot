const axios = require("axios");
const TelegramBot = require("node-telegram-bot-api");
const cron = require("node-cron");

require("dotenv").config();

// ✅ من Environment Variables (مهم جدًا)
const TOKEN = "8660953584:AAEyRRopqxt6VXV28KLLq49I_QdVsRE0lXo";
const CHAT_ID = "8195190300";
const bot = new TelegramBot(TOKEN);

// API
const API = "https://arbeitnow.com/api/job-board-api";

let sent = new Set();

async function getJobs() {
  try {
    const res = await axios.get(API, {
      headers: {
        "User-Agent": "Mozilla/5.0"
      }
    });

    return res.data.data || [];

  } catch (err) {
    console.log("Fetch error:", err.message);
    return [];
  }
}

// 🎯 فلترة Frontend + Junior
const KEYWORDS = [
  "frontend",
  "front-end",
  "react",
  "next",
  "javascript",
  "web developer"
];

function match(job) {
  const text = (
    (job.title || "") + " " + (job.description || "")
  ).toLowerCase();

  const frontendKeywords = [
    "frontend",
    "front-end",
    "react",
    "next",
    "javascript",
    "web developer"
  ];

  const excluded = [
    "backend",
    "designer",
    "marketing",
    "sales",
    "manager",
    "data",
    ".net"
  ];

  const isFrontend = frontendKeywords.some(k => text.includes(k));
  const isJunior =
    text.includes("junior") ||
    text.includes("intern") ||
    text.includes("entry");

  const isExcluded = excluded.some(k => text.includes(k));

  return isFrontend && isJunior && !isExcluded;
}

async function run() {
  const jobs = await getJobs();

  for (let job of jobs) {
    try {
      if (!job.slug || sent.has(job.slug)) continue;

      // ✅ فلترة
      if (!match(job)) continue;

      sent.add(job.slug);

      // 🧠 منع تضخم الذاكرة
      if (sent.size > 200) sent.clear();

      const title = job.title || "No title";
      const company = job.company_name || "Unknown";
      const location = job.location || "Remote";
      const link = job.url || "#";

      console.log("Sending job:", title);

      await bot.sendMessage(CHAT_ID, `
💼 *${title}*
🏢 ${company}
🌍 ${location}

🔗 [Apply Here](${link})
      `, {
        parse_mode: "Markdown"
      });

    } catch (err) {
      console.log("Error sending job:", err.message);
    }
  }
}

// ⏱️ كل 10 دقايق
cron.schedule("*/10 * * * *", run);

// 🔥 تشغيل فوري
run();

console.log("Bot started...");