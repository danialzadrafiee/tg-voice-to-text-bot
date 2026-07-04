const TELEGRAM_TOKEN = "8927469633:AAGfy0E4W4pzCf8MMbq3Te7afYAQ0xPsnto";

module.exports = async (req, res) => {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const webhookUrl = `https://${host}/api/webhook`;

  const resp = await fetch(
    `https://api.telegram.org/bot${TELEGRAM_TOKEN}/setWebhook?url=${encodeURIComponent(webhookUrl)}`
  );
  const data = await resp.json();
  res.status(200).json({ webhookUrl, telegramResponse: data });
};
