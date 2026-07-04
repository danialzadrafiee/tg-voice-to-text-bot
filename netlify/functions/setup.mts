import type { Context, Config } from "@netlify/functions";

const TELEGRAM_TOKEN = "8927469633:AAGfy0E4W4pzCf8MMbq3Te7afYAQ0xPsnto";

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const webhookUrl = `${url.protocol}//${url.host}/webhook`;

  const resp = await fetch(
    `https://api.telegram.org/bot${TELEGRAM_TOKEN}/setWebhook?url=${encodeURIComponent(webhookUrl)}`
  );
  const data = await resp.json();

  return new Response(JSON.stringify({ webhookUrl, telegramResponse: data }), {
    headers: { "Content-Type": "application/json" },
  });
};

export const config: Config = {
  path: "/setup",
};
