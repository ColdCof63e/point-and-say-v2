import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import {rateLimit} from 'express-rate-limit';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const geminiApiKey = process.env.GEMINI_API_KEY;
if(!geminiApiKey){
  throw new Error('Missing API key in the backend/.env');
}
const ai = new GoogleGenAI({apiKey: geminiApiKey});

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'point-and-say-api' });
});

app.post("/api/v1/identify", async(req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', targetLanguage='French'} = req.body;
    if(!imageBase64)
      return res.status(400).json({error: "imageBase 64 is required!"})

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: [
        {inlineData: {data: imageBase64, mimeType}},
        `Identify the main object and return its ${targetLanguage} word, phonetic guide and a short example sentence`,
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            objectEnglish: {type: Type.STRING},
            word: {type: Type.STRING},
            phonetic: {type: Type.STRING},
            exampleSentence: {type: Type.STRING}
          },
          required: ['objectEnglish', 'word', 'phonetic', 'exampleSentence'],
        },
      },
    });
    return res.json(JSON.parse(response.text || '{}'));
  } catch (err) {
    console.error('Gemini identify error: ', err);
    return res.status(500).json({error: "Failed to identify the object!"})
  }
});

app.post('/api/v1/feedback', (req, res) => {
  try {
    const {objectEnglish, correctedWord, language="French"} = req.body || {};
    if(!objectEnglish || !correctedWord){
      return res.status(400).json({error: `Missing Object English: ${objectEnglish} and Correct Word: ${correctedWord}`})
    }
    return res.status(202).json({status: "Queued", memory: {
      objectEnglish,
      correctedWord,
      language
    }})
  } catch (err) {
    console.error("Feedback error", err);
    return res.status(500).json({error: "Processing Object English or Correct Word failed!"})
  }
});

app.listen(PORT, () => {
  console.log(`API shield listening on http://localhost:${PORT}`);
});