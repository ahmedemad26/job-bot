const axios = require("axios");
const TelegramBot = require("node-telegram-bot-api");
const cron = require("node-cron");

const TOKEN = "8660953584:AAFh6QEBn7lU-zHHEMy13vbadrfuDPJp_-s"; // ⚠️ غير التوكن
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

// 🎯 فلترة ذكية
function match(job) {
  const text = (
    (job.title || "") +
    " " +
    (job.description || "")
  ).toLowerCase();

  const isFrontend =
    text.includes("frontend") ||
    text.includes("react") ||
    text.includes("next");

  const isEnglish =
    text.includes("developer") ||
    text.includes("engineer");

  const isJunior =
    text.includes("junior") ||
    text.includes("intern") ||
    text.includes("entry");

  return isFrontend && isEnglish && isJunior;
}

async function run() {
  const jobs = await getJobs();

  for (let job of jobs) {
    try {
      if (!job.slug || sent.has(job.slug)) continue;

      // 👇 أهم سطر (الفلترة)
      if (!match(job)) continue;

      sent.add(job.slug);

      const title = job.title || "No title";
      const company = job.company_name || "Unknown";
      const location = job.location || "Remote";
      const link = job.url || "No link";

      console.log("Sending job:", title);

      await bot.sendMessage(CHAT_ID, `
💼 ${title}
🏢 ${company}
🌍 ${location}
🔗 ${link}
      `);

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