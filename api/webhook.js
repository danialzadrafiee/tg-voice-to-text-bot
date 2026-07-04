const TELEGRAM_TOKEN = "8927469633:AAGfy0E4W4pzCf8MMbq3Te7afYAQ0xPsnto";
const ELEVEN_API_KEY = "sk_879ea65101aedeeb65f670c10a47d0cf7f05ef5725da67f2";
const TG_API = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(200).send("ok");
    return;
  }

  try {
    const update = req.body;
    const message = update && update.message;

    if (!message) {
      res.status(200).send("ok");
      return;
    }

    const chatId = message.chat.id;
    const voice = message.voice || message.audio;

    if (!voice) {
      if (message.text) {
        await fetch(`${TG_API}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: "یه ویس برام بفرست تا برات متنش کنم 🎙️",
          }),
        });
      }
      res.status(200).send("ok");
      return;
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

    res.status(200).send("ok");
  } catch (err) {
    console.error(err);
    res.status(200).send("ok");
  }
};
