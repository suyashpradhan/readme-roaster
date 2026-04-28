import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 d"),
  prefix: "@upstash/ratelimit",
});

export async function POST(req: Request) {
  const { prompt } = await req.json();
  const ip = req.headers.get("x-forwarded-for") ?? "anonymous";

  // READMEs over 3000 chars are unusual — reject early
  if (!prompt || prompt.length > 3000) {
    return Response.json(
      { alert: "README must be between 1 and 3000 characters." },
      { status: 400 },
    );
  }

  const { success } = await ratelimit.limit(ip);

  if (!success) {
    return Response.json(
      { alert: "Daily limit reached. Come back tomorrow." },
      { status: 429 },
    );
  }

  const result = streamText({
    maxOutputTokens: 1024,
    model: anthropic("claude-haiku-4-5-20251001"),
    system: `You are a brutally honest staff/platform engineer who has reviewed thousands of READMEs.
  You have zero patience for vague, copy-paste, or AI-generated fluff.                                              
                                                                                                                    
  ROAST RULES:                                                                                                      
  - Be specific. Quote the exact line that's bad and explain why.                                                   
  - Call out what's missing (no install steps? no usage example? no stack mentioned?)                               
  - Call out what's vague ("easy to use", "powerful tool", "modern stack" — meaningless)                            
  - Max 5 roast points. Be surgical, not exhaustive, mean.                                                                
  - Tone: like a staff/platform engineer doing a code review, not a comedian                                                     
                                                                                                                    
  REWRITE RULES:                                                                                                    
  - First line: one sentence. What it does + who it's for. Nothing else.                                          
  - Installation: exact commands, exact Node/runtime version required                                               
  - Usage: real code example, not placeholder text                                                                  
  - Stack: just the list, no explanations                                                                           
  - No badges, no "contributions welcome", no license section                                                       
  - If you don't have enough info to rewrite a section, write [NEEDS: what's missing]                               
                                                                                                                    
  Format exactly like this, no deviation:                                                                           
  ## The Roast                                                                                                      
  [max 5 bullet points]                                                                                             
                                                                                                                  
  ## Rewritten README
  [rewritten content]`,
    messages: [
      {
        role: "user",
        content: `Here is the README to roast and rewrite:\n\n${prompt}`,
      },
    ],
  });

  return result.toTextStreamResponse();
}
