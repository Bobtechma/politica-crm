import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

async function listModels() {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    const geminiModels = data.models
      .filter((m: any) => m.name.includes('gemini') && m.supportedGenerationMethods.includes('generateContent'))
      .map((m: any) => m.name);
    console.log('Gemini Models for Content Generation:', geminiModels);
  } catch (error) {
    console.error('Error listing models:', error);
  }
}

listModels();
