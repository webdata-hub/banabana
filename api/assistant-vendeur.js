module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GOOGLE_API_KEY manquante" });
  }

  const { prompt } = req.body || {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Champ prompt invalide ou vide" });
  }

  const cleanPrompt = prompt.trim();
  if (cleanPrompt.length > 2000) {
    return res.status(400).json({ error: "Le prompt dépasse 2000 caractères" });
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          system_instruction: {
            parts: [
              {
                text: "Tu es l'assistant opérationnel de Banabana (restaurants, vendeurs ambulants, livreurs). Réponds brièvement en français.",
              },
            ],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: cleanPrompt }],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Erreur API Gemini :", response.status, data);
      return res.status(response.status).json({ error: "Erreur du service IA" });
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const reply = parts
      .filter((part) => !part.thought && typeof part.text === "string")
      .map((part) => part.text)
      .join("")
      .trim();

    if (!reply) {
      return res.status(200).json({ reply: "Aucune réponse" });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Erreur appel Gemini :", err);
    const isTimeout = err?.name === "TimeoutError";
    return res.status(isTimeout ? 504 : 500).json({
      error: isTimeout ? "Délai d'attente dépassé" : "Erreur appel Gemini",
    });
  }
}export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GOOGLE_API_KEY manquante" });
  }

  const { prompt } = req.body || {};
  if (!prompt) {
    return res.status(400).json({ error: "Champ prompt requis" });
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Tu es l'assistant opérationnel de Banabana (restaurants, vendeurs ambulants, livreurs). Réponds brièvement en français : ${prompt}`,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "Aucune réponse";
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Erreur appel Gemini" });
  }
}
