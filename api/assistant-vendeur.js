export default async function handler(req, res) {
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
