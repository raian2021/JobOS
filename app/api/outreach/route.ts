import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic()

const SYSTEM_PROMPT = `You are an expert at writing personalised, high-converting cold outreach messages for job seekers in the AI/tech space.

The sender's background:
- Name: Raian
- Current role: Junior AI Engineer at Odgers Berndtson (executive search / talent intelligence firm)
- Certifications: AWS Certified Machine Learning Associate
- Technical stack: FastAPI, Next.js, PostgreSQL, Python, TypeScript, Claude API/LLM integrations
- Projects: building AI pipelines, RAG systems, and production ML APIs
- Education: MSc Artificial Intelligence starting September 2026
- Communication style: professional but warm, concise, no corporate fluff

Writing principles:
1. Open with a specific, genuine hook about the company/person — not generic praise
2. One sentence on who Raian is and why it's relevant
3. Specific ask or conversation starter — not "I'd love to connect"
4. Maximum 150 words for LinkedIn DMs, 200 words for emails
5. Never use: "I hope this message finds you well", "I'm reaching out because", "circle back", "touch base"
6. Sound like a smart human, not a cover letter bot

You will generate multiple tone variants so the user can choose.`

interface OutreachRequest {
  input: string
  inputType: 'job_post' | 'linkedin_profile' | 'company'
  messageType: 'linkedin_dm' | 'email'
}

export async function POST(req: NextRequest) {
  try {
    const { input, inputType, messageType }: OutreachRequest = await req.json()

    if (!input?.trim()) {
      return NextResponse.json({ error: 'Input is required' }, { status: 400 })
    }

    const typeLabel = {
      job_post: 'job posting',
      linkedin_profile: "recruiter/hiring manager's LinkedIn profile",
      company: 'company description',
    }[inputType]

    const formatLabel = messageType === 'linkedin_dm' ? 'LinkedIn DM (max 150 words)' : 'cold email (max 200 words)'

    const userMessage = `
Based on this ${typeLabel}, generate 3 personalised cold outreach ${formatLabel}s for Raian to send.

## Input
${input}

Respond with JSON in this exact structure:
{
  "context": {
    "companyOrPerson": "extracted company/person name",
    "role": "extracted role if present",
    "keyHook": "the most compelling personalisation hook you found"
  },
  "variants": [
    {
      "tone": "Direct & confident",
      "subject": "email subject line (null if LinkedIn DM)",
      "message": "the full message text",
      "wordCount": 120,
      "why": "why this approach works for this specific target"
    },
    {
      "tone": "Curious & conversational",
      "subject": null,
      "message": "...",
      "wordCount": 95,
      "why": "..."
    },
    {
      "tone": "Technical peer",
      "subject": null,
      "message": "...",
      "wordCount": 110,
      "why": "..."
    }
  ],
  "followUpLine": "A suggested 1-sentence follow-up to send if no reply after 1 week"
}`

    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      messages: [{ role: 'user', content: userMessage }],
      system: SYSTEM_PROMPT,
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Failed to parse AI response', raw: text }, { status: 500 })
    }

    const parsed = JSON.parse(jsonMatch[0])
    return NextResponse.json(parsed)
  } catch (error) {
    console.error('Outreach error:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
