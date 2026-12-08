import { createBot } from "./src/bot.js";

const bot = createBot();

const main = async () => {
  await bot.api.deleteWebhook();
  console.log("Бот запущено локально (polling)...");
  await bot.start();
}

main().catch((err) => {
  console.error("Не вдалося запустити бота:", err);
  process.exit(1);
});
