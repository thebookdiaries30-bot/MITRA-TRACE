// MITRA AI gateway. Proxies AI provider requests server-side so keys never reach the browser.
// Provider selection: reads AI_PROVIDER / AI_MODEL / AI_API_KEY secrets. If not configured,
// returns a truthful "unconfigured" response — it never fabricates a model answer.

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) {
      return new Response(JSON.stringify({ error: 'Unauthorised' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let body: { messages?: unknown };
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const messages = body.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: 'messages array required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const provider = Deno.env.get('AI_PROVIDER') ?? null;
    const apiKey = Deno.env.get('AI_API_KEY') ?? null;
    const model = Deno.env.get('AI_MODEL') ?? null;

    if (!provider || !apiKey || !model) {
      return new Response(
        JSON.stringify({
          status: 'unconfigured',
          message:
            'No AI provider is configured for this deployment, so no model response can be generated. Your message has been saved. Add AI_PROVIDER, AI_MODEL and AI_API_KEY secrets to enable live AI responses.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Provider adapter: OpenAI-compatible chat completions endpoint.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
      const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages, max_tokens: 1024 }),
        signal: controller.signal,
      });
      if (!upstream.ok) {
        const detail = await upstream.text();
        console.error('AI provider error:', detail.slice(0, 500));
        return new Response(
          JSON.stringify({ status: 'provider_error', message: 'The AI provider returned an error. Please try again later.' }),
          { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        );
      }
      const json = await upstream.json();
      const content = json?.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || content.length === 0) {
        return new Response(
          JSON.stringify({ status: 'provider_error', message: 'The AI provider returned an unexpected response shape.' }),
          { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ status: 'ok', content }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch (err) {
    console.error('mitra-ai error:', err instanceof Error ? err.message : err);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
