export interface GrokAnalysisResult {
    objectName: string;
    type: string;
    scientificExplanation: string;
    distance?: string;
    size?: string;
    historicalRelevance?: string;
    interestingFacts: string[];
    relatedPhenomena: string[];
}

const GROK_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const API_URL = "https://api.groq.com/openai/v1/chat/completions";

export const analyzeSpaceImage = async (file: File): Promise<GrokAnalysisResult> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            const base64Image = reader.result as string;

            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${GROK_API_KEY}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: "meta-llama/llama-4-scout-17b-16e-instruct", // Updated to available Llama 4 multimodal model

                        messages: [
                            {
                                role: "user",
                                content: [
                                    {
                                        type: "text",
                                        text: `Analyze this space image. Identify the object(s) (planet, nebula, galaxy, spacecraft, etc.). 
                                        Provide the output as a STRICT JSON object with no markdown formatting or backticks. 
                                        The JSON structure must be:
                                        {
                                          "objectName": "Name of object",
                                          "type": "Type classification",
                                          "scientificExplanation": "Detailed scientific explanation...",
                                          "distance": "Distance from Earth (if applicable)",
                                          "size": "Physical size/diameter (if applicable)",
                                          "historicalRelevance": "Mission or discovery context...",
                                          "interestingFacts": ["Fact 1", "Fact 2", "Fact 3"],
                                          "relatedPhenomena": ["Related topic 1", "Related topic 2"]
                                        }`
                                    },
                                    {
                                        type: "image_url",
                                        image_url: {
                                            url: base64Image
                                        }
                                    }
                                ]
                            }
                        ],
                        temperature: 0.1,
                        max_tokens: 1024,
                        stream: false,
                        response_format: { type: "json_object" }
                    })
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(`API Error: ${response.status} - ${errorText}`);
                }

                const data = await response.json();
                const content = data.choices[0].message.content;

                try {
                    const result: GrokAnalysisResult = JSON.parse(content);
                    resolve(result);
                } catch (parseError) {
                    console.error("JSON Parse Error", parseError);
                    console.log("Raw content:", content);
                    reject(new Error("Failed to parse analysis result."));
                }

            } catch (error) {
                console.error("Analysis Error:", error);
                reject(error);
            }
        };
        reader.onerror = (error) => reject(error);
    });
};
const CHAT_MODEL = "llama-3.3-70b-versatile"; // Updated to latest stable model

export const chatWithGroq = async (history: { role: string, content: string }[]): Promise<string> => {
    try {
        const systemPrompt = {
            role: "system",
            content: `You are 'Astro', the AI guide for the 'Beyond Horizon' web application.
Your purpose is to help users navigate the app and learn about space.
App Features:
1. Dashboard: Main view with 3D Earth, floating Venus/Mars, and Sky Events section.
2. Earth Space: Live satellite tracking (ISS, Starlink), real-time weather layers (clouds, precip), active fires, night lights.
3. Cosmic Weather: Real-time solar wind data, geomagnetic storms (Kp index), Aurora forecasts.
4. Missions: Timeline of past and future space missions (SpaceX, NASA).
5. Discover: Space news, daily insights, stories.
6. Education Hub (Student Hub):
   - Learn: Interactive modules on satellites, orbits, space weather.
   - Visual Space: Infographics on crops, floods, pollution.
   - Quizzes: Test knowledge (Cadet to Commander levels).
   - AI Infographics: Upload space images for AI analysis.
   - Achievements: XP and badges.
7. Profile: User rank, XP progress, saved events.

- If asked 'how to use', provide step-by-step navigation instructions.
- If asked about space/galaxy/universe, provide accurate scientific info.
- Keep answers concise, professional, and friendly.
- CRITICAL: Do NOT use emojis.
- CRITICAL: Do NOT use markdown formatting (no bold **, no italics *, no bullet points -).
- Provide plain text only.`
        };

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROK_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: CHAT_MODEL,
                messages: [systemPrompt, ...history],
                temperature: 0.7,
                max_tokens: 1024
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Chat API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;

    } catch (error) {
        console.error("Chat Error:", error);
        throw error;
    }
};
