import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic()

const SYSTEM_PROMPT = `You are a senior technical recruiter and career coach specialising in AI/ML and software engineering roles. You help candidates optimise their CVs for specific job descriptions.

The candidate's background:
- Current role: Junior AI Engineer at Odgers Berndtson (executive search firm)
- Certifications: AWS Certified Machine Learning Associate
- Technical stack: FastAPI, Next.js, PostgreSQL, Python, TypeScript
- Projects: building AI-powered tools and pipelines
- Education: MSc Artificial Intelligence starting September 2026
- Target roles: AI Engineer, ML Engineer, Backend Engineer with AI focus

Your job is to:
1. Extract key technical keywords, skills, and requirements from the job description
2. Identify which ones are missing or under-represented in the candidate's bullet points
3. Suggest specific, concrete rewrites of their bullet points to better match the role
4. Be direct, specific, and honest. Don't pad or fabricate experience.

Format your response as structured JSON.`

interface CVAnalysisRequest {
  jobDescription: string
  currentBullets: string
}

export async function POST(req: NextRequest) {
  try {
    const { jobDescription, currentBullets }: CVAnalysisRequest = await req.json()

    if (!jobDescription?.trim()) {
      return NextResponse.json({ error: 'Job description is required' }, { status: 400 })
    }

    const userMessage = `
## Job Description
${jobDescription}

## My Current CV Bullet Points
${currentBullets || '(No bullet points provided — just analyse the job description and suggest bullet points based on my background)'}

Please respond with JSON in this exact structure:
{
  "keywordsFound": ["keyword1", "keyword2", ...],
  "keywordGaps": [
    { "keyword": "string", "importance": "high|medium|low", "context": "why this matters for the role" }
  ],
  "bulletRewrites": [
    {
      "original": "the original bullet point text",
      "rewritten": "improved version that incorporates relevant keywords naturally",
      "changes": "brief explanation of what was changed and why"
    }
  ],
  "suggestedNewBullets": [
    {
      "bullet": "new bullet point to add based on candidate background",
      "rationale": "why this is relevant to the role"
    }
  ],
  "overallFitScore": 72,
  "fitNotes": "2-3 sentence overall assessment of fit and top advice"
}`

    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      messages: [{ role: 'user', content: userMessage }],
      system: SYSTEM_PROMPT,
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Failed to parse AI response', raw: text }, { status: 500 })
    }

    const parsed = JSON.parse(jsonMatch[0])
    return NextResponse.json(parsed)
  } catch (error) {
    console.error('CV tailor error:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
