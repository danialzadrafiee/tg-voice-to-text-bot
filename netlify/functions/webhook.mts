import type { Context, Config } from "@netlify/functions";

const TELEGRAM_TOKEN = "8927469633:AAGfy0E4W4pzCf8MMbq3Te7afYAQ0xPsnto";
const ELEVEN_API_KEY = "sk_879ea65101aedeeb65f670c10a47d0cf7f05ef5725da67f2";
const TG_API = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;

export default async (req: Request, context: Context) => {
  if (req.method !== "POST") {
    return new Response("ok");
  }

  try {
    const update = await req.json();
    const message = update && update.message;

    if (!message) {
      return new Response("ok");
    }

    const chatId = message.chat.id;
    const voice = message.voice || message.audio;

    if (!voice) {
      return new Response("ok");
    }

    // 1) resolve file path on Telegram servers
    const fileResp = await fetch(`${TG_API}/getFile?file_id=${voice.file_id}`);
    const fileData = await fileResp.json();
    const filePath = fileData.result.file_path;
    const fileUrl = `https://api.telegram.org/file/bot${TELEGRAM_TOKEN}/${filePath}`;

    // 2) download the audio
    const audioResp = await fetch(fileUrl);
    const audioBuffer = await audioResp.arrayBuffer();
    const audioBlob = new Blob([audioBuffer]);

    // 3) send to ElevenLabs Scribe v2 for transcription
    const form = new FormData();
    form.append("model_id", "scribe_v2");
    form.append("file", audioBlob, "audio.ogg");

    const sttResp = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
      method: "POST",
      headers: { "xi-api-key": ELEVEN_API_KEY },
      body: form,
    });

    const sttData = await sttResp.json();
    const text = sttData && sttData.text ? sttData.text : "متوجه نشدم، دوباره امتحان کن.";

    // 4) reply on Telegram
    await fetch(`${TG_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });

    return new Response("ok");
  } catch (err) {
    console.error(err);
    return new Response("ok");
  }
};

export const config: Config = {
  path: "/webhook",
};
