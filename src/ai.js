import Groq from "groq-sdk";

const DEFAULT_MODEL = "openai/gpt-oss-120b";
const MAX_TELEGRAM_MESSAGE_LENGTH = 4000;

let groqClient = null;

const getGroqClient = () => {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("Не задано змінну середовища GROQ_API_KEY");
    }
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

export const askGroq = async (prompt) => {
  const client = getGroqClient();
  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;

  const completion = await client.chat.completions.create({
    model,
    messages: [
      {
        role: "system",
        content:
          "Ти корисний AI-асистент у Telegram-боті. Відповідай чітко, лаконічно і по суті мовою запиту користувача. Обсяг відповіді — не більше 4000 символів. Пиши простим текстом без Markdown-розмітки.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 1024,
  });

  const reply = completion.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    return "Не вдалося отримати відповідь від AI. Спробуйте ще раз.";
  }

  if (reply.length > MAX_TELEGRAM_MESSAGE_LENGTH) {
    return `${reply.slice(0, MAX_TELEGRAM_MESSAGE_LENGTH)}...`;
  }

  return reply;
}
