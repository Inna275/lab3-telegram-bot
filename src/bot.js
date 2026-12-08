import { Bot, InlineKeyboard } from "grammy";
import { MENU_CONTENT } from "./config.js";
import { askGroq } from "./ai.js";

const createMainMenuKeyboard = () =>
  new InlineKeyboard()
    .text("Студент", "menu:student")
    .row()
    .text("IT-технології", "menu:it")
    .row()
    .text("Контакти", "menu:contacts")
    .row()
    .text("Prompt AI", "menu:ai");

const createBackKeyboard = () => new InlineKeyboard().text("Назад", "menu:back");

export const createBot = (token = process.env.BOT_TOKEN) => {
  if (!token) {
    throw new Error("Не задано змінну середовища BOT_TOKEN");
  }

  const bot = new Bot(token);

  bot.command("start", async (ctx) => {
    await ctx.reply(MENU_CONTENT.welcome, {
      reply_markup: createMainMenuKeyboard(),
    });
  });

  bot.callbackQuery("menu:student", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.editMessageText(MENU_CONTENT.student, {
      reply_markup: createBackKeyboard(),
    });
  });

  bot.callbackQuery("menu:it", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.editMessageText(MENU_CONTENT.it, {
      reply_markup: createBackKeyboard(),
    });
  });

  bot.callbackQuery("menu:contacts", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.editMessageText(MENU_CONTENT.contacts, {
      reply_markup: createBackKeyboard(),
    });
  });

  bot.callbackQuery("menu:ai", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.editMessageText(MENU_CONTENT.aiPrompt, {
      reply_markup: createBackKeyboard(),
    });
  });

  bot.callbackQuery("menu:back", async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.editMessageText(MENU_CONTENT.welcome, {
      reply_markup: createMainMenuKeyboard(),
    });
  });

  bot.on("message:text", async (ctx) => {
    const prompt = ctx.message.text.trim();
    if (!prompt || prompt.startsWith("/")) {
      return;
    }

    await ctx.replyWithChatAction("typing");

    try {
      const answer = await askGroq(prompt);
      await ctx.reply(answer, {
        reply_markup: createMainMenuKeyboard(),
      });
    } catch (error) {
      console.error("Groq API error:", error);
      await ctx.reply(
        "Сталася помилка під час звернення до AI.",
        {
          reply_markup: createMainMenuKeyboard(),
        }
      );
    }
  });

  bot.catch((err) => {
    console.error("Telegram bot error:", err);
  });

  return bot;
}
