
import { config } from 'dotenv';
config();

import { genkit } from 'genkit'; // Import the genkit factory
import { googleAI } from '@genkit-ai/googleai';

// Create a local Genkit instance for development/testing this flow
const localDevAI = genkit({
  plugins: [googleAI()], // Configure plugins directly
  // No need for logLevel or devMode here for this simple script
});

// Define a flow using the local AI instance
export const helloFlow = localDevAI.defineFlow(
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

    console.log(response.text); // Access text directly as per Genkit v1.x

    return response.text;
  }
);

// Example of running the flow (optional, for local testing)
// You might run this with a command like `genkit flow:run helloFlow '"Chris"'`
// or by uncommenting the line below and running `tsx src/ai/dev.ts`
// helloFlow('ChrisFromDev');
