
import { config } from 'dotenv';
config();

import { devMode, configureGenkit, logLevel, defineFlow, generate as genkitGenerate } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

configureGenkit({
  plugins: [googleAI({ models: ['gemini-1.5-flash'] })],
  logLevel: logLevel.debug,
  enableTracingAndMetrics: true,
  devMode: devMode.WorkersOrFunctions,
});

import '@/ai/flows/generate-content-from-lyrics-and-photo.ts';
import '@/ai/flows/generate-social-post.ts';

export const helloFlow = defineFlow(
  {
    name: 'helloFlow',
    inputSchema: String,
    outputSchema: String,
  },
  async (name) => {
    const response = await genkitGenerate({
      prompt: `Hello Gemini, my name is ${name}`,
      model: 'gemini-1.5-flash',
    });

    console.log(response.text);

    return response.text;
  }
);

helloFlow('Chris');
