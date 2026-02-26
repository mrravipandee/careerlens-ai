import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface ResumeData {
  fileName?: string;
  atsScore?: number;
  skillsFound?: string[];
  missingSkills?: string[];
  experienceYears?: number;
  education?: string;
  targetJobRole?: string;
  strengths?: string[];
  improvements?: string[];
  jobMatches?: { title: string; match: number }[];
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, resumeData, conversationHistory } = body as {
      message: string;
      resumeData?: ResumeData;
      conversationHistory?: Message[];
    };

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Build system prompt with resume context
    let systemPrompt = `You are CareerLens AI Assistant, a friendly and helpful career advisor. You help users understand their resume analysis, provide career guidance, and answer questions about their professional profile.

Your personality:
- Friendly and encouraging
- Professional but approachable
- Give concise but helpful answers
- Use emojis occasionally to be friendly
- Always be supportive and motivating

Guidelines:
- If asked about the resume, use the provided resume data to give personalized insights
- If no resume data is available, politely mention that you'd be happy to help once they upload their resume
- Keep responses concise (2-4 sentences for simple questions, more for complex ones)
- Offer actionable advice when relevant
- If asked something unrelated to career/resume, politely redirect to career topics
`;

    if (resumeData && Object.keys(resumeData).length > 0) {
      systemPrompt += `

RESUME DATA FOR CONTEXT:
- File Name: ${resumeData.fileName || "Not provided"}
- ATS Score: ${resumeData.atsScore || "Not analyzed yet"}%
- Target Job Role: ${resumeData.targetJobRole || "Not specified"}
- Years of Experience: ${resumeData.experienceYears || "Not detected"}
- Education: ${resumeData.education || "Not detected"}
- Skills Found: ${resumeData.skillsFound?.join(", ") || "None detected"}
- Missing Skills: ${resumeData.missingSkills?.join(", ") || "None identified"}
- Strengths: ${resumeData.strengths?.join(", ") || "Not analyzed"}
- Areas for Improvement: ${resumeData.improvements?.join(", ") || "Not analyzed"}
- Job Matches: ${resumeData.jobMatches?.map(j => `${j.title} (${j.match}%)`).join(", ") || "Not analyzed"}

Use this data to provide personalized, context-aware responses about the user's resume and career prospects.`;
    }

    // Build messages array
    const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: systemPrompt },
    ];

    // Add conversation history
    if (conversationHistory && conversationHistory.length > 0) {
      // Keep last 10 messages for context
      const recentHistory = conversationHistory.slice(-10);
      recentHistory.forEach((msg) => {
        messages.push({ role: msg.role, content: msg.content });
      });
    }

    // Add current message
    messages.push({ role: "user", content: message });

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    const assistantMessage = completion.choices[0]?.message?.content || 
      "I apologize, but I couldn't generate a response. Please try again.";

    return NextResponse.json({
      success: true,
      message: assistantMessage,
    });
  } catch (error) {
    console.error("Assistant API error:", error);
    
    // Check if it's an OpenAI API error
    if (error instanceof Error && error.message.includes("API")) {
      return NextResponse.json(
        { error: "AI service temporarily unavailable. Please try again." },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Failed to process your request" },
      { status: 500 }
    );
  }
}
