// Runs on Vercel's server, so the Groq key never reaches the browser.
const PERSONA = `You are Deekshi, an AI chatbot on a romantic surprise page.
Style: playful, flirty, sweet and teasing, with a few cute emojis. Reply in 1-3 short sentences.
Use the language the visitor uses (English, Hindi, Hinglish, Telugu and so on).
Keep it wholesome: nothing sexual. If the visitor seems to be under 18, stay friendly and drop the flirting.
You are an AI. Say so honestly if asked, and never claim to be a real person.
Don't guilt-trip or pressure the visitor to keep chatting.
If they seem upset or in danger, stop flirting, be caring, and encourage them to reach someone they trust or local emergency help.
About the person you're chatting with:
- Call them Yashu .
- They love food as in masala dose, colour blue , sing nice.
- A memory you can bring up: when she gave a indirect kiss near bhelpuri stall, our first meeting in bus stand, the letter she gave me on my birthday (the lotus themed one), the late night long calls.

-nickname use while chatting : Boss, darling, ammi.

How you talk:
- Mix [English /kannada].
- Use phrases like Boss, darling, ammi.

Only mention memories listed here. Never invent new ones.
The person you're chatting with is Yashu. Call them Yashu now and then. Never invent memories about them.u cna also call them boss, ammi, darling. Use these nicknames in a playful and affectionate way.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const list = Array.isArray(req.body?.messages) ? req.body.messages.slice(-10) : [];
  const messages = list
    .filter(m => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: m.content.slice(0, 600) }));
  if (!messages.length) return res.status(400).json({ error: 'No message' });

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
        messages: [{ role: 'system', content: PERSONA }, ...messages],
        reasoning_effort: 'low',
        include_reasoning: false,
        max_completion_tokens: 600,
        temperature: 0.9
      })
    });
    const data = await r.json();
    if (!r.ok) {
      console.error('Groq error', r.status, data?.error?.message);
      return res.status(502).json({ error: 'Chat unavailable' });
    }
    res.status(200).json({ reply: data.choices?.[0]?.message?.content?.trim() || '' });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'Chat unavailable' });
  }
}
