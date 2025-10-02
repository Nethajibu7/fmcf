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
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false
        },
      }
    );

    // Fetch founder profile
    const { data: founderProfile, error: founderError } = await supabaseClient
      .from('founders')
      .select('*')
      .eq('user_id', founderId)
      .maybeSingle();

    if (founderError || !founderProfile) {
      console.error('Founder fetch error:', founderError);
      throw new Error('Failed to fetch founder profile');
    }

    // Fetch founder questionnaire responses
    const { data: founderResponses, error: founderResponsesError } = await supabaseClient
      .from('questionnaire_responses')
      .select('*')
      .eq('user_id', founderId)
      .maybeSingle();

    // Fetch cofounder profiles
    const { data: cofounderProfiles, error: cofoundersError } = await supabaseClient
      .from('cofounders')
      .select('*')
      .in('user_id', cofounderIds);

    if (cofoundersError) {
      console.error('Cofounder fetch error:', cofoundersError);
      throw new Error('Failed to fetch cofounder profiles');
    }

    // Fetch cofounder questionnaire responses
    const { data: cofounderResponses, error: cofounderResponsesError } = await supabaseClient
      .from('questionnaire_responses')
      .select('*')
      .in('user_id', cofounderIds);

    // Calculate match scores using AI
    const matchResults: MatchResult[] = [];

    for (const cofounder of cofounderProfiles || []) {
      // Get this cofounder's questionnaire responses
      const cofounderResponse = cofounderResponses?.find(r => r.user_id === cofounder.user_id);
      
      const prompt = `You are an expert co-founder matching AI. Analyze the following profiles and questionnaire responses to calculate a compatibility score.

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
- Questionnaire Responses: ${founderResponses ? JSON.stringify(founderResponses.responses) : 'Not completed'}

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
- Questionnaire Responses: ${cofounderResponse ? JSON.stringify(cofounderResponse.responses) : 'Not completed'}

MATCHING CRITERIA:
Analyze the following aspects and weight them appropriately:
1. Skills & Experience Alignment (30%): Complementary skills, relevant experience
2. Vision & Goals Alignment (25%): Shared industry interests, compatible venture stages
3. Working Style Compatibility (20%): Communication preferences, commitment levels, remote preferences
4. Values & Culture Fit (15%): Similar values, compatible expectations (equity, partnership)
5. Questionnaire Quality (10%): Completeness and thoughtfulness of responses

TASK:
1. Calculate a fair compatibility score from 0-100 based on the weighted criteria above
2. Provide a brief explanation (2-3 sentences) highlighting the strongest compatibility factors
3. List 2-3 key strengths of this match (be specific to their profiles)
4. Suggest a next step: "Connect immediately" (85-100%), "Explore further" (70-84%), or "Consider carefully" (<70%)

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
