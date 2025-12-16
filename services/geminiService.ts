import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY;

// Initialize the client.
// Note: In a real production app, you might want to handle the missing key more gracefully in the UI,
// but per instructions we assume it exists.
const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export const generateTimeline = async (sourceContext: string, srtContent: string): Promise<string> => {
  if (!apiKey) {
    return "Error: API_KEY is missing from the environment.";
  }

  try {
    const prompt = `
      I have two files. 
      
      File 1 is the "Source Context" (the original script or text content).
      File 2 is the "SRT" (subtitle file with timestamps).

      Your task is to match the content from the Source Context to the timestamps found in the SRT file.
      The Source Context might not match the SRT word-for-word (it might be a script vs spoken word), so use semantic matching to find the best fit start and end times for each logical section of the Source Context.

      Here is the Source Context:
      """
      ${sourceContext}
      """

      Here is the SRT Content:
      """
      ${srtContent}
      """

      Please output the result in the following format exactly:

      SOURCE CONTEXT TIMELINE:

      Source Context 1: [The text snippet from Source Context] ([Start Timestamp] --> [End Timestamp])
      
      Source Context 2: [The next text snippet] ([Start Timestamp] --> [End Timestamp])

      ... and so on.

      If a part of the source context cannot be found in the SRT, label it as (Not found in SRT).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Disable thinking for faster response on simple text matching
      }
    });

    return response.text || "Sorry, I couldn't generate the timeline. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while communicating with the AI. Please check the console for details.";
  }
};