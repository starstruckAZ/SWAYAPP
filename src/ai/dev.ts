
import { config } from 'dotenv';
config();

import { genkit, configureGenkit, defineFlow, devMode, logLevel } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

// Configure a local Genkit instance for this dev script
configureGenkit({
  plugins: [googleAI({ models: ['gemini-1.5-flash'] })],
  logLevel: logLevel.debug,
  enableTracingAndMetrics: true,
  devMode: devMode.WorkersOrFunctions, // or devMode.FlowServer if you prefer
});

// Create a local AI instance for this script to use for generation
const localDevAI = genkit();

// Import flows to make them available to the dev server/tools
import '@/ai/flows/generate-content-from-lyrics-and-photo.ts';
import '@/ai/flows/generate-social-post.ts';

export const helloFlow = defineFlow(
  {
    name: 'helloFlow',
    inputSchema: String,
    outputSchema: String,
  },
  async (name) => {
    // Use the generate method from the local AI instance
    const response = await localDevAI.generate({
      prompt: `Hello Gemini, my name is ${name}`,
      model: 'gemini-1.5-flash', // Ensure this model is available/configured
    });

    console.log(response.text);

    return response.text;
  }
);

// Example of running the flow (optional, for local testing)
// You might run this with a command like `genkit flow:run helloFlow '"Chris"'`
// or by uncommenting the line below and running `tsx src/ai/dev.ts`
// helloFlow('Chris');
