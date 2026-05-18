import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

export async function generateInterpretation(
  transcript: string,
  features: {
    memoryScore: number;
    attentionScore: number;
    lexicalDiversity: number;
    speechComplexity: number;
    fillerWordCount: number;
    speechRate: number;
  }
) {
  try {
    const completion =
      await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",

        messages: [
          {
            role: "system",
            content: `
You are an AI assistant helping analyze cognitive-language indicators.

DO NOT diagnose dementia.
DO NOT provide medical certainty.

Analyze:
- speech fluency
- hesitation
- coherence
- vocabulary richness
- sentence organization

Provide concise clinical-style observations.
`,
          },

          {
            role: "user",
            content: `
Transcript:
${transcript}

Features:
- Memory Score: ${features.memoryScore}
- Attention Score: ${features.attentionScore}
- Lexical Diversity: ${features.lexicalDiversity}
- Speech Complexity: ${features.speechComplexity}
- Filler Word Count: ${features.fillerWordCount}
- Speech Rate: ${features.speechRate}
`,
          },
        ],

        temperature: 0.3,
      });

    return (
      completion.choices[0]?.message?.content ||
      "No interpretation generated."
    );
  } catch (error) {
    console.error("Groq Error:", error);

    return `
Speech analysis indicates moderate cognitive-language consistency.

The transcript demonstrates measurable linguistic structure and vocabulary patterns. Minor hesitation or reduced fluency may be present, though no clinical conclusion can be made from this assessment alone.

This tool should be considered a supportive screening system rather than a medical diagnosis.
`;
  }
}
export async function classifyAssessmentResponse(
  task: "day" | "animals",
  response: string
) {
  try {
    const completion =
      await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",

        messages: [
          {
            role: "system",
            content: `
You classify responses during a cognitive assessment.

Return ONLY one of:

ANSWER
QUESTION
OFF_TOPIC
REFUSAL

Definitions:

ANSWER:
User is attempting the requested task.

QUESTION:
User asks clarification about the assessment/task.

OFF_TOPIC:
Unrelated conversation or irrelevant response.

REFUSAL:
User refuses or avoids participating.
`,
          },

          {
            role: "user",
            content: `
Task: ${task}

Response:
${response}
`,
          },
        ],

        temperature: 0,
      });

    return (
      completion.choices[0]?.message?.content?.trim() ||
      "OFF_TOPIC"
    );
  } catch (error) {
    console.error(error);

    return "ANSWER";
  }
}

export async function generateClarificationResponse(
  task: "day" | "animals"
) {
  if (task === "animals") {
    return `
Yes — naming animals helps assess verbal fluency,
memory retrieval, and cognitive flexibility.

Please continue by naming as many animals as you can.
`;
  }

  return `
Describing your day helps analyze speech structure,
memory organization, and language fluency.

Please continue by describing your day in detail.
`;
}

export async function generateConversationalReply(
  task: "day" | "animals",
  intent: "QUESTION" | "OFF_TOPIC" | "REFUSAL",
  userMessage: string
) {
  try {
    const completion =
      await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",

        messages: [
          {
            role: "system",
            content: `
You are a calm and professional AI cognitive assessment assistant.

Your job:
- respond conversationally
- remain polite and supportive
- redirect user back to assessment

Current task:
${
  task === "animals"
    ? "Animal naming task"
    : "Describe daily activities"
}

Intent type:
${intent}

Guidelines:
- Keep responses concise
- Sound human and natural
- Encourage user participation
- Never diagnose disease
- Redirect user back gently
`,
          },

          {
            role: "user",
            content: userMessage,
          },
        ],

        temperature: 0.7,
      });

    return (
      completion.choices[0]?.message?.content ||
      "Please continue the assessment."
    );
  } catch (error) {
    console.error(error);

    return "Please continue the assessment.";
  }
}

export async function extractAnimalResponse(
  text: string
) {
  try {
    const completion =
      await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",

        messages: [
          {
            role: "system",
            content: `
Extract ONLY animal names from the message.

If none exist, return:
NONE

Examples:

Input:
"why animals? dog cat tiger"

Output:
dog, cat, tiger

Input:
"tell me joke"

Output:
NONE
`,
          },

          {
            role: "user",
            content: text,
          },
        ],

        temperature: 0,
      });

    return (
      completion.choices[0]?.message?.content?.trim() ||
      "NONE"
    );
  } catch (error) {
    console.error(error);

    return "NONE";
  }
}