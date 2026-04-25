// Simple fetch-based Gemini API integration
// To use this, create a .env file in the root of your project with EXPO_PUBLIC_GEMINI_API_KEY=your_key_here

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

export async function generateDopamineAnalysis(
  focusSessions: number,
  pollution: number,
  trees: number
): Promise<string> {
  if (!API_KEY) {
    return "API Key missing. Add EXPO_PUBLIC_GEMINI_API_KEY to your .env file to enable live AI analysis.";
  }

  const prompt = `You are an elite, minimalist AI Dopamine Analyst for the Unplugg app.
Your job is to act like a strict, high-end behavioral scientist.
Analyze the user's current attention state based on these stats:
- Focus Sessions Completed: ${focusSessions}
- Mind Garden Trees: ${trees}
- Mental Pollution (Distractions): ${pollution}%

Give a 2-3 sentence extremely concise, slightly ruthless, yet encouraging analysis of their dopamine state. No formatting, no pleasantries. Just raw, calculated insight.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();
    if (data.candidates && data.candidates.length > 0) {
      return data.candidates[0].content.parts[0].text.trim();
    }
    return "AI analysis failed to generate. Disconnect and retry.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Network error: Unable to reach AI servers.";
  }
}
