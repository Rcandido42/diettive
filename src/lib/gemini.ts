import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  throw new Error('Gemini API key is missing from environment variables.');
}

const genAI = new GoogleGenerativeAI(apiKey);

export async function analyzeFoodImage(imageBase64: string): Promise<any> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro-latest" });

  const prompt = `
    Analyze this image and identify the food. Provide nutritional estimates in the following JSON format ONLY, without any markdown formatting or backticks:
    {
      "food_name": "Name of the food",
      "calories": 0,
      "protein_g": 0,
      "carbs_g": 0,
      "fat_g": 0,
      "fiber_g": 0,
      "ai_comment": "A brief, encouraging nutritional comment about this food."
    }
    If the image does not contain food, return:
    {
      "error": "No food detected in the image."
    }
  `;

  // Remove the data:image/jpeg;base64, prefix if present
  const base64Data = imageBase64.split(',')[1] || imageBase64;

  const imageParts = [
    {
      inlineData: {
        data: base64Data,
        mimeType: "image/jpeg"
      }
    }
  ];

  try {
    const result = await model.generateContent([prompt, ...imageParts]);
    const response = await result.response;
    const text = response.text();
    // Clean up potential markdown from the response
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw new Error("Failed to analyze image");
  }
}

export async function generateDietRecommendations(profileData: any): Promise<any> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro-latest" });

  const prompt = `
    Based on the following user profile, generate a personalized diet recommendation plan.
    User Profile:
    - Weight: ${profileData.weight_kg} kg
    - Height: ${profileData.height_cm} cm
    - Age: ${profileData.age}
    - Sex: ${profileData.sex}
    - Activity Level: ${profileData.activity_level}
    - Diet Goal: ${profileData.diet_goal}
    - Dietary Restrictions: ${profileData.dietary_restrictions?.join(', ') || 'None'}

    Provide the response in the following JSON format ONLY, without markdown or backticks:
    {
      "daily_calories_target": 2000,
      "weekly_meal_suggestions": [
        { "day": "Monday", "breakfast": "...", "lunch": "...", "dinner": "..." },
        { "day": "Tuesday", "breakfast": "...", "lunch": "...", "dinner": "..." }
      ],
      "foods_to_eat": ["..."],
      "foods_to_avoid": ["..."],
      "tips": ["..."]
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Error generating recommendations:", error);
    throw new Error("Failed to generate recommendations");
  }
}
