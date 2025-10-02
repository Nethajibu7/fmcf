import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface MatchResult {
  userId: string;
  matchPercentage: number;
  explanation: string;
  keyStrengths: string[];
  suggestedNextStep: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { founderId, cofounderIds } = await req.json();

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          persistSession: false,
        },
      }
    );

    // Fetch founder profile with all related data
    const { data: founderProfile, error: founderError } = await supabaseClient
      .from('founders')
      .select('*, questionnaire_responses!user_id(*)')
      .eq('user_id', founderId)
      .maybeSingle();

    if (founderError || !founderProfile) {
      throw new Error('Failed to fetch founder profile');
    }

    // Fetch cofounder profiles
    const { data: cofounderProfiles, error: cofoundersError } = await supabaseClient
      .from('cofounders')
      .select('*, questionnaire_responses!user_id(*)')
      .in('user_id', cofounderIds);

    if (cofoundersError) {
      throw new Error('Failed to fetch cofounder profiles');
    }

    // Calculate match scores using AI
    const matchResults: MatchResult[] = [];

    for (const cofounder of cofounderProfiles || []) {
      const prompt = `You are an expert co-founder matching AI. Analyze the following profiles and calculate a compatibility score.

FOUNDER PROFILE:
- Name: ${founderProfile.full_name}
- Industry: ${founderProfile.industry || 'Not specified'}
- Location: ${founderProfile.location_city || 'Not specified'}
- Bio: ${founderProfile.bio || 'Not provided'}
- Equity Expectations: ${founderProfile.equity_expectations || 'Not specified'}
- Venture Status: ${founderProfile.venture_status?.join(', ') || 'Not specified'}
- What I Look For: ${founderProfile.what_i_look_for?.join(', ') || 'Not specified'}
- Value I Add: ${founderProfile.value_i_add?.join(', ') || 'Not specified'}
- Remote Preference: ${founderProfile.remote_preference || 'Not specified'}

CO-FOUNDER PROFILE:
- Name: ${cofounder.full_name}
- Industry: ${cofounder.industry || 'Not specified'}
- Location: ${cofounder.location_city || 'Not specified'}
- Bio: ${cofounder.bio || 'Not provided'}
- Equity Expectations: ${cofounder.equity_expectations || 'Not specified'}
- Venture Status: ${cofounder.venture_status?.join(', ') || 'Not specified'}
- What I Look For: ${cofounder.what_i_look_for?.join(', ') || 'Not specified'}
- Value I Add: ${cofounder.value_i_add?.join(', ') || 'Not specified'}
- Remote Preference: ${cofounder.remote_preference || 'Not specified'}

TASK:
1. Calculate a compatibility score from 0-100
2. Provide a brief explanation (2-3 sentences) of why this match is strong or weak
3. List 2-3 key strengths of this match
4. Suggest a next step (e.g., "Connect immediately", "Explore further", "Consider carefully")

Respond ONLY with valid JSON in this exact format:
{
  "matchPercentage": <number 0-100>,
  "explanation": "<string>",
  "keyStrengths": ["<string>", "<string>", "<string>"],
  "suggestedNextStep": "<string>"
}`;

      const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
      if (!lovableApiKey) {
        throw new Error('LOVABLE_API_KEY not configured');
      }

      const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${lovableApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
        }),
      });

      if (!aiResponse.ok) {
        console.error('AI Gateway error:', await aiResponse.text());
        throw new Error('Failed to get AI response');
      }

      const aiData = await aiResponse.json();
      const content = aiData.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No content in AI response');
      }

      // Parse AI response
      const matchData = JSON.parse(content);

      matchResults.push({
        userId: cofounder.user_id,
        matchPercentage: matchData.matchPercentage,
        explanation: matchData.explanation,
        keyStrengths: matchData.keyStrengths,
        suggestedNextStep: matchData.suggestedNextStep,
      });
    }

    return new Response(
      JSON.stringify({ matches: matchResults }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
