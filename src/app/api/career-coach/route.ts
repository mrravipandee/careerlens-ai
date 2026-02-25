import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Force Node.js runtime (required for OpenAI SDK)
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ProfileData {
  skills: string[];
  education: string;
  experience: string;
  interests: string[];
  careerGoals: string;
}

interface CareerPath {
  id: string;
  title: string;
  match: number;
  description: string;
  requiredSkills: string[];
  salaryRange: { min: number; max: number; currency: string };
  growth: string;
  demand: 'high' | 'medium' | 'low';
  timeline: string;
  locations: string[];
}

interface Certification {
  id: string;
  title: string;
  provider: string;
  duration: string;
  cost: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  rating: number;
  url: string;
  skills: string[];
  relevance: 'high' | 'medium' | 'low';
}

interface LearningResource {
  id: string;
  title: string;
  type: 'course' | 'book' | 'tutorial' | 'video' | 'community';
  provider: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  url: string;
}

export async function POST(request: NextRequest) {
  try {
    // Validate API key first
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.error('OPENAI_API_KEY is not set in environment variables');
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Please add OPENAI_API_KEY to .env.local' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const profileData: ProfileData = body.profile;

    if (!profileData || !profileData.skills || profileData.skills.length === 0) {
      return NextResponse.json(
        { error: 'Please provide at least one skill' },
        { status: 400 }
      );
    }

    // Initialize OpenAI client
    const client = new OpenAI({ apiKey });

    const prompt = `You are an expert AI career coach. Based on the following user profile, provide comprehensive career guidance.

USER PROFILE:
- Skills: ${profileData.skills.join(', ')}
- Education Level: ${profileData.education || 'Not specified'}
- Experience Level: ${profileData.experience || 'Not specified'}
- Career Interests: ${profileData.interests?.join(', ') || 'Not specified'}
- Career Goals: ${profileData.careerGoals || 'Not specified'}

Analyze this profile and provide career recommendations in the following JSON format. Be specific and realistic with salaries, timelines, and requirements.

{
  "recommendations": [
    {
      "id": "1",
      "title": "Job Title",
      "match": 85,
      "description": "Brief description of the role",
      "requiredSkills": ["skill1", "skill2", "skill3", "skill4"],
      "salaryRange": { "min": 60000, "max": 120000, "currency": "$" },
      "growth": "High",
      "demand": "high",
      "timeline": "6-12 months",
      "locations": ["Remote", "City1", "City2"]
    }
  ],
  "roadmap": {
    "title": "Primary Career Path Name",
    "timeline": "Total estimated time",
    "steps": [
      {
        "phase": "foundation",
        "title": "Phase Title",
        "duration": "2-3 months",
        "tasks": ["Task 1", "Task 2", "Task 3", "Task 4"],
        "current": true
      }
    ]
  },
  "certifications": [
    {
      "id": "1",
      "title": "Certification Name",
      "provider": "Provider Name",
      "duration": "Duration",
      "cost": "Cost info",
      "level": "Beginner",
      "rating": 4.8,
      "url": "https://example.com",
      "skills": ["skill1", "skill2"],
      "relevance": "high"
    }
  ],
  "learningResources": [
    {
      "id": "1",
      "title": "Resource Name",
      "type": "course",
      "provider": "Provider",
      "duration": "Duration",
      "level": "Beginner",
      "url": "https://example.com"
    }
  ]
}

IMPORTANT:
1. Provide exactly 3 career recommendations, ordered by match percentage (highest first)
2. The roadmap should have 4 phases (foundation, intermediate, advanced, job-ready)
3. Provide 3-4 relevant certifications
4. Provide 4-5 learning resources (mix of courses, books, tutorials)
5. All URLs should be real, valid links to actual courses/certifications when possible
6. Match percentages should be realistic based on current skills vs required skills
7. Salary ranges should be realistic for the role and experience level
8. Be specific and practical in your recommendations

Return ONLY the JSON object, no additional text or markdown.`;

    // Call OpenAI API
    const completion = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert AI career coach. Return only valid JSON without markdown code blocks."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 8192,
    });

    const text = completion.choices[0]?.message?.content;

    if (!text) {
      console.error('Empty response from OpenAI');
      return NextResponse.json(
        { error: 'Received empty response from AI' },
        { status: 500 }
      );
    }

    // Parse the JSON response
    let careerData;
    try {
      // Remove markdown code blocks if present
      const cleanedText = text
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/gi, '')
        .trim();
      careerData = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('Failed to parse OpenAI response:', text);
      console.error('Parse error:', parseError);
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      );
    }

    // Validate and ensure proper structure
    const recommendations: CareerPath[] = (careerData.recommendations || []).map(
      (rec: Record<string, unknown>, idx: number) => ({
        id: (rec.id as string) || String(idx + 1),
        title: (rec.title as string) || 'Career Path',
        match: Math.min(100, Math.max(0, (rec.match as number) || 75)),
        description: (rec.description as string) || '',
        requiredSkills: (rec.requiredSkills as string[]) || [],
        salaryRange: {
          min: ((rec.salaryRange as Record<string, unknown>)?.min as number) || 50000,
          max: ((rec.salaryRange as Record<string, unknown>)?.max as number) || 100000,
          currency: ((rec.salaryRange as Record<string, unknown>)?.currency as string) || '$',
        },
        growth: (rec.growth as string) || 'Medium',
        demand: (['high', 'medium', 'low'].includes(rec.demand as string)
          ? rec.demand
          : 'medium') as CareerPath['demand'],
        timeline: (rec.timeline as string) || '6-12 months',
        locations: (rec.locations as string[]) || ['Remote'],
      })
    );

    const roadmap = {
      title: (careerData.roadmap?.title as string) || recommendations[0]?.title || 'Career Path',
      timeline: (careerData.roadmap?.timeline as string) || '12-18 months',
      steps: ((careerData.roadmap?.steps as Record<string, unknown>[]) || []).map(
        (step: Record<string, unknown>, idx: number) => ({
          phase: (step.phase as string) || `phase-${idx + 1}`,
          title: (step.title as string) || `Phase ${idx + 1}`,
          duration: (step.duration as string) || '2-3 months',
          tasks: (step.tasks as string[]) || [],
          current: idx === 0,
        })
      ),
    };

    const certifications: Certification[] = (careerData.certifications || []).map(
      (cert: Record<string, unknown>, idx: number) => ({
        id: (cert.id as string) || String(idx + 1),
        title: (cert.title as string) || 'Certification',
        provider: (cert.provider as string) || 'Online Platform',
        duration: (cert.duration as string) || '3-6 months',
        cost: (cert.cost as string) || 'Varies',
        level: (['Beginner', 'Intermediate', 'Advanced'].includes(cert.level as string)
          ? cert.level
          : 'Beginner') as Certification['level'],
        rating: Math.min(5, Math.max(0, (cert.rating as number) || 4.5)),
        url: (cert.url as string) || '#',
        skills: (cert.skills as string[]) || [],
        relevance: (['high', 'medium', 'low'].includes(cert.relevance as string)
          ? cert.relevance
          : 'medium') as Certification['relevance'],
      })
    );

    const learningResources: LearningResource[] = (careerData.learningResources || []).map(
      (res: Record<string, unknown>, idx: number) => ({
        id: (res.id as string) || String(idx + 1),
        title: (res.title as string) || 'Learning Resource',
        type: (['course', 'book', 'tutorial', 'video', 'community'].includes(res.type as string)
          ? res.type
          : 'course') as LearningResource['type'],
        provider: (res.provider as string) || 'Online',
        duration: (res.duration as string) || 'Self-paced',
        level: (['Beginner', 'Intermediate', 'Advanced'].includes(res.level as string)
          ? res.level
          : 'Beginner') as LearningResource['level'],
        url: (res.url as string) || '#',
      })
    );

    return NextResponse.json({
      success: true,
      data: {
        recommendations,
        roadmap,
        certifications,
        learningResources,
      },
    });
  } catch (error) {
    console.error('Career coach API error:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to generate career recommendations';
    if (error instanceof Error) {
      if (error.message.includes('invalid_api_key') || error.message.includes('Incorrect API key')) {
        errorMessage = 'Invalid API key. Please check your OPENAI_API_KEY in .env.local';
      } else if (error.message.includes('rate_limit') || error.message.includes('429')) {
        errorMessage = 'API rate limit exceeded. Please try again later.';
      } else if (error.message.includes('model_not_found') || error.message.includes('404')) {
        errorMessage = 'Model not found. Please check the model name configuration.';
      } else if (error.message.includes('insufficient_quota')) {
        errorMessage = 'API quota exceeded. Please check your OpenAI billing.';
      } else {
        errorMessage = error.message;
      }
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
