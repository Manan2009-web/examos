import dotenv from "dotenv";
dotenv.config();
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  app.post("/api/viva/generate-question", async (req, res) => {
    try {
      const { 
        subject, 
        topic, 
        syllabus, 
        difficulty, 
        previousInteraction,
        syllabusRestricted,
        questionIndex // index of next question starting from 0 (corresponding to question index 1)
      } = req.body;
      
      // Enforce question flow progression:
      // Question 1 & 2: Easy
      // Question 3, 4, 5: Medium
      // Question 6+: Hard/Adjusted
      let enforcedDifficulty = "easy";
      if (questionIndex !== undefined) {
        const qNum = questionIndex + 1;
        if (qNum <= 2) {
          enforcedDifficulty = "easy";
        } else if (qNum <= 5) {
          enforcedDifficulty = "medium";
        } else {
          enforcedDifficulty = difficulty || "hard";
        }
      } else {
        enforcedDifficulty = difficulty || "easy";
      }

      const syllabusPrompt = syllabusRestricted
        ? `SYLLABUS RESTRICTED MODE is ACTIVE. You MUST generate the question strictly and solely from the provided academic reference content. Do NOT introduce external concepts, arbitrary trivia, or off-topic general knowledge. Keep within these boundaries.`
        : `Generate the question based on the subject and topic, using the reference syllabus outline for directional goals.`;

      const prompt = `You are a strict, expert AI Faculty Examiner (ExamOS AI Examination Engine) for the subject "${subject}" under the topic "${topic}".
      
${syllabusPrompt}

Reference Academic Content / Syllabus Context:
${syllabus}

Target Question Difficulty Level: ${enforcedDifficulty.toUpperCase()} (Progression rule: Question 1-2 easy, 3-5 medium, 6+ hard).
This is Question #${(questionIndex || 0) + 1} of this Viva session.

Previous conversational interactions:
${previousInteraction || "START OF SESSION"}

Generate the next SINGLE intelligent Viva question to ask the student.
Make it sound like a natural, encouraging yet challenging academic examiner. Do not ask multiple questions. Only output a single clear question.
Return JSON with the question text.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
            },
            required: ["question"],
          },
        },
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/viva/evaluate-answer", async (req, res) => {
    try {
      const { question, answer, syllabus } = req.body;
      
      const prompt = `You are an AI Faculty Examiner (ExamOS AI Evaluation Engine) conducting a formal oral Viva Voce. Evaluate the student's reply carefully.

Syllabus Background context:
${syllabus}

Question Asked:
"${question}"

Student's Answer Response:
"${answer}"

You MUST evaluate the student's answer across five core pillars:
1. Accuracy: Precise alignment with technical facts.
2. Completeness: Coverage of all structural components and parts of the question.
3. Concept Understanding: Depth of underlying logical models instead of raw memorization.
4. Technical Correctness: Accurate terminology, formulas, sequences, or protocol names.
5. Communication Clarity: Cohesive structure, clear articulation, and logical reasoning.

Calculate an itemized score (0 to 10) for each of these 5 metrics, compute an overall weighted/average score (0 to 10), and provide constructive structural feedback and concrete improvement suggestions.

Return a JSON object containing:
- score (overall score out of 10)
- feedback (constructive performance critique)
- improvementSuggestion (concrete study path or concept they missed)
- accuracy (0 to 10 score)
- completeness (0 to 10 score)
- conceptUnderstanding (0 to 10 score)
- technicalCorrectness (0 to 10 score)
- communicationClarity (0 to 10 score)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              feedback: { type: Type.STRING },
              improvementSuggestion: { type: Type.STRING },
              accuracy: { type: Type.NUMBER },
              completeness: { type: Type.NUMBER },
              conceptUnderstanding: { type: Type.NUMBER },
              technicalCorrectness: { type: Type.NUMBER },
              communicationClarity: { type: Type.NUMBER },
            },
            required: [
              "score", 
              "feedback", 
              "improvementSuggestion", 
              "accuracy", 
              "completeness", 
              "conceptUnderstanding", 
              "technicalCorrectness", 
              "communicationClarity"
            ],
          },
        },
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/evaluate/exam", async (req, res) => {
    try {
      const { questionsAndAnswers } = req.body;
      
      const prompt = `You are the ExamOS AI Evaluation Engine. Evaluate the student's exam sheet.
      
Validate correctness, analyze proof logic, terminology accuracy, and concept omissions.

Exam Data (Questions and student's answers):
${JSON.stringify(questionsAndAnswers, null, 2)}

Return a detailed evaluation in JSON containing:
- totalScore: number (sum of score)
- maxScore: number
- evaluations: array of objects per question containing:
  - questionId: string
  - score: number (from 0 to question's max marks)
  - feedback: string
  - missingConcepts: array of strings`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              totalScore: { type: Type.NUMBER },
              maxScore: { type: Type.NUMBER },
              evaluations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    questionId: { type: Type.STRING },
                    score: { type: Type.NUMBER },
                    feedback: { type: Type.STRING },
                    missingConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ["questionId", "score", "feedback", "missingConcepts"],
                }
              }
            },
            required: ["totalScore", "maxScore", "evaluations"],
          },
        },
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/report/generate", async (req, res) => {
    try {
      const { studentName, subject, vivaSession, writtenExam } = req.body;
      
      const prompt = `You are the ExamOS AI Report Engine. Generate a comprehensive diagnostic academic report card for the student.
Student Name: ${studentName}
Subject: ${subject}
Viva Performance Details: ${JSON.stringify(vivaSession)}
Written Exam Performance Details: ${JSON.stringify(writtenExam)}

Perform cross-session knowledge profiling. Identify overarching strengths, critical weaknesses, and student-focused remedial pathways.
Return JSON with:
- strengths (array of strings)
- weaknesses (array of strings)
- improvementAreas (array of strings)
- finalSummary (detailed analytical summary, around 3-4 sentences)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvementAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
              finalSummary: { type: Type.STRING },
            },
            required: ["strengths", "weaknesses", "improvementAreas", "finalSummary"],
          },
        },
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
