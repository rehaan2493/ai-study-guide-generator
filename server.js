import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Fallback Mock Data centered around "AI for Climate Resilience"
const INITIAL_MOCK_DATA = {
  topic: "AI for Climate Resilience: Predicting Extreme Weather Events",
  studyGuide: {
    title: "AI & Neural Modeling for Climate Resilience",
    overview: "This guide focuses on the integration of Deep Learning, Graph Neural Networks (GNNs), and satellite telemetries to predict extreme weather events. With climate change intensifying atmospheric rivers, hurricanes, and severe droughts, modern deep learning architectures are stepping in to bypass traditional, computationally taxing supercomputer physical models.",
    sections: [
      {
        heading: "1. Graph Neural Networks (GNNs) in Global Weather",
        bulletPoints: [
          "Graph Neural Networks represent the Earth's atmosphere as an unstructured, spherical mesh of nodes, capturing fluid flows far better than standard grids.",
          "Models like Google DeepMind's GraphCast operate at on a 0.25-degree resolution, forecasting thousands of meteorological variables (temp, humidity, wind) simultaneously.",
          "GNNs achieve standard 10-day global forecasts in under 60 seconds, utilizing exponentially lower power compared to traditional numerical weather prediction (NWP) systems.",
          "Instead of solving non-linear partial differential equations directly, GNNs learn implicit grid dynamics from historical reanalysis datasets like ERA5."
        ]
      },
      {
        heading: "2. Multispectral Satellite Segmentation & ConvNets",
        bulletPoints: [
          "Dual-polarized geostationary satellites (such as GOES-R) feed raw thermodynamic channels straight into spatial convolutional structures.",
          "Deep computer vision models segment cloud systems, detecting high-level convective zones and rapid cyclogenesis signatures hours before storm walls form.",
          "Attention-gated skip connections (U-Net architectures) map rain rate and storm surge severity with high spatial precision, bypassing manual meteorological estimations.",
          "By processing continuous pixel flows, convolutional LSTMs map storm trajectories, calculating localized risk matrices for coastlines."
        ]
      },
      {
        heading: "3. Reinforcement Learning & Risk Control",
        bulletPoints: [
          "Dynamic risk models use reinforcement learning to formulate early-warning decisions, scheduling water reservoir pre-releases based on forecasted rainfall.",
          "Intelligent power grids dynamically route backup arrays away from predicted high-wind pathways to mitigate cascading structural electrical fire risks.",
          "AI models assist municipal logistics by simulating million-agent evacuation paths, routing emergency fleets in real time around flash flood choke-points."
        ]
      }
    ],
    keyTerms: [
      {
        term: "GraphCast",
        definition: "A DeepMind ML weather model utilizing graph networks on structured geo-data to surpass top-tier physics systems in speed and precision."
      },
      {
        term: "ERA5 Reanalysis",
        definition: "The fifth generation ECMWF atmospheric reanalysis database, providing global, high-resolution climate history back to 1940 used to train forecasting AIs."
      },
      {
        term: "Convective Storm Fronts",
        definition: "Unstable atmospheric regions characterized by high thermal updrafts, historically difficult to simulate but now easily tracked via spatial attention masks."
      }
    ]
  },
  flashcards: [
    {
      id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      is_review: true,
      topic_tag: "Graph Neural Networks",
      question: "How do Graph Neural Networks (GNNs) represent the Earth's atmosphere for weather modeling?",
      answer: "GNNs map the Atmosphere as an unstructured spherical mesh graph of nodes. This lets the neural layers calculate localized fluid trajectories and pressure vectors without being constrained to blocky pixel-grid cells.",
      misconception_check: "Avoid assuming GNNs run slow mathematical equations of atmospheric physics. Instead, they quickly approximate patterns learned purely from historical weather distributions."
    },
    {
      id: "e2f0a1c3-8f0a-40a2-9b0d-da9f1a2345bc",
      is_review: false,
      topic_tag: "ERA5 Reanalysis",
      question: "What dataset is typically used to pre-train global meteorological AIs, and what is its composition?",
      answer: "The ERA5 Reanalysis dataset compiled by the ECMWF. It contains high-resolution hourly records of global weather coordinates spanning from 1940 to the present.",
      misconception_check: "Do not mistake ERA5 for raw, uncorrected weather logs. It is a highly processed, physically simulated historical 'reanalysis' dataset that blends raw signals with physics models."
    },
    {
      id: "3a0b12cd-d56d-49ee-818f-a9cbef234f59",
      is_review: true,
      topic_tag: "ML Forecasting",
      question: "What is the primary operational advantage of ML-based forecasting models over traditional numerical physical NWP models?",
      answer: "Incredible operational speed and resource efficiency. An ML model can compute a highly accurate 10-day global forecast in less than 60 seconds on a single TPU, whereas physical NWP requires supercomputer arrays running for hours.",
      misconception_check: "Don't assume NWP models are obsolete or that ML models train without them. ML models rely heavily on physical simulations like ERA5 for their initial physical training foundations."
    },
    {
      id: "88c3de75-7b56-4ffd-8d6e-927cbcd8ad41",
      is_review: false,
      topic_tag: "U-Net Processing",
      question: "Why do dual skip-connections in U-Net architectures improve predictions on satellite precipitation over simple downsamplers?",
      answer: "The skip-connections in U-Net retain high-frequency spatial context (sharp storm boundaries) while the encoder extracts abstract atmospheric traits, ensuring both accurate path tracing and fine-grained rainfall scaling.",
      misconception_check: "Beware of assuming simple downsampling works. Standard downsampling causes severe loss of fine-grained storm edges; dual skip-connections are critical to resolve tiny localized flood basins."
    }
  ]
};

// GET Route to fetch initial data
app.get('/api/initial-data', (req, res) => {
  res.json(INITIAL_MOCK_DATA);
});

// POST Route to generate new study packs
app.post('/api/generate', async (req, res) => {
  const { notes, profile } = req.body;

  if (!notes || notes.trim() === "") {
    return res.status(400).json({ error: "No curriculum notes or syllabus text provided." });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // Return friendly error instructing how to add the key safely
    return res.status(200).json({
      error: "API_KEY_MISSING",
      message: "The Gemini API key is missing or set to a placeholder. To generate dynamic study guides, please enter your actual Gemini API key in the 'Secrets' panel in Google AI Studio."
    });
  }

  // Construct the spaced repetition profile text
  let performanceSection = "";
  if (profile) {
    performanceSection = `[Performance Profile]:
- Struggled Concepts (Prioritize review cards for these): ${profile.struggled || "None"}
- Mastered Concepts (Skip or minimize basic questions for these): ${profile.mastered || "None"}

Please check if any of these struggled concepts are present in the provided study material, and create dedicated review cards for them.`;
  } else {
    performanceSection = `[Performance Profile]:
- Struggled Concepts (Prioritize review cards for these): Graph Neural Networks, ERA5
- Mastered Concepts (Skip or minimize basic questions for these): Weather Maps, Satellite UI

Please check if any of these struggled concepts are present in the provided study material, and create dedicated review cards for them.`;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const prompt = `You are an expert Educational Agent and Study Guide Architect designed to combat the "Illusion of Competence."
Your goal is to process the user's uploaded study materials AND their historical performance data to generate hyper-personalized, active-recall flashcards using spaced repetition.

Analyze the following input:

${performanceSection}

[Study Material]:
${notes}

Instructions:
1. Provide a title, structured summary and key concepts.
2. Outline exactly 2 or 3 high-impact sections with clear, educational, and concise bullet points (2 to 3 key bullet points per section) strictly grounded in the [Study Material]. Keep them informative and focused.
3. Identify 3 critical technical definitions.
4. Acting as an expert Educational Agent designed to combat the "Illusion of Competence", build a cohesive card deck of exactly 4 highly targeted active-recall flashcards:
   - At least 1 (if applicable based on the profile) must be a review of a struggled concept.
   - You must prioritize generating review flashcards for concepts the user previously "struggled with" listed in the [Performance Profile].
   - You must skip or minimize basic concepts the user has already "mastered" listed in the [Performance Profile].
   - Base your flashcards STRICTLY on the contents of the provided [Study Material].
   - Seek to test deep conceptual understanding, relationships, or applications rather than simple rote definitions.
   - For each flashcard, you MUST include a "misconception_check" which explains a common mistake or trap students fall into regarding this specific concept.
   - Label each card's "is_review" as true if it targets a struggled concept, and false otherwise.
   - Provide a short 3-word maximum tag in "topic_tag" representing the concept context (e.g. "DNS Servers").
   - Set "id" as a unique generated UUID string.

Generate your response in standard JSON format conforming exactly to the following database schema:
{
  "topic": "Unified topic title characterizing the notes",
  "studyGuide": {
    "title": "Title of the study guide",
    "overview": "Short introductory overview paragraph",
    "sections": [
      {
        "heading": "Section Heading",
        "bulletPoints": ["Highly detailed bullet point 1", "Detailed bullet point 2"]
      }
    ],
    "keyTerms": [
      {
        "term": "Term Name",
        "definition": "Definition explanation"
      }
    ]
  },
  "flashcards": [
    {
      "id": "A unique UUID string",
      "is_review": true,
      "topic_tag": "A short 1-3 word tag for the concept (e.g., 'DNS Servers')",
      "question": "A challenging question testing application of a concept found in the document.",
      "answer": "The concise, accurate answer based on the text.",
      "misconception_check": "A brief explanation of a common trap or misunderstanding related to this concept."
    }
  ]
}`;

    // Request Gemini Flash to compile the study pack with an incremental retry mechanism
    let response;
    let attempts = 0;
    const maxAttempts = 3;
    let lastError = null;

    while (attempts < maxAttempts) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              required: ["topic", "studyGuide", "flashcards"],
              properties: {
                topic: { type: Type.STRING },
                studyGuide: {
                  type: Type.OBJECT,
                  required: ["title", "overview", "sections", "keyTerms"],
                  properties: {
                    title: { type: Type.STRING },
                    overview: { type: Type.STRING },
                    sections: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        required: ["heading", "bulletPoints"],
                        properties: {
                          heading: { type: Type.STRING },
                          bulletPoints: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                          }
                        }
                      }
                    },
                    keyTerms: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        required: ["term", "definition"],
                        properties: {
                          term: { type: Type.STRING },
                          definition: { type: Type.STRING }
                        }
                      }
                    }
                  }
                },
                flashcards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["id", "is_review", "topic_tag", "question", "answer", "misconception_check"],
                    properties: {
                      id: { type: Type.STRING },
                      is_review: { type: Type.BOOLEAN },
                      topic_tag: { type: Type.STRING },
                      question: { type: Type.STRING },
                      answer: { type: Type.STRING },
                      misconception_check: { type: Type.STRING }
                    }
                  }
                }
              }
            },
            temperature: 0.2
          }
        });
        lastError = null;
        break; // Success! Break retry loop
      } catch (err) {
        attempts++;
        lastError = err;
        console.warn(`[RETRY] Gemini API call failed on attempt ${attempts}/${maxAttempts}. Error: ${err.message}`);
        if (attempts < maxAttempts) {
          // Linear backoff delay: 1s, 2s
          await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
        }
      }
    }

    if (lastError) {
      throw lastError; // Re-throw the final error if all attempts still failed
    }

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No text response from Gemini model.");
    }

    const payload = JSON.parse(resultText);
    res.json(payload);

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    res.status(500).json({
      error: "GENERATION_ERROR",
      message: "The AI system encountered a terminal matrix error while compiling cards. Details: " + error.message
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[CORE] Server booted successfully. Listening on port ${PORT}`);
});
