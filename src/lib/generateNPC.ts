import { supabase } from '@/integrations/supabase/client';
import { generateWithGoogle } from '@/lib/gemini';
import { generateWithOllama } from '@/lib/ollama';
import type { GeneratorSettings } from '@/hooks/useGeneratorSettings';

/** Uses the existing provider paths; generation never saves a character. */
export async function generateNPC(prompt: string, settings: GeneratorSettings): Promise<unknown> {
  if (settings.provider !== 'ollama' && !navigator.onLine) throw new Error('Reconnect to generate an opponent, or add one manually.');
  let result: { parsed?: unknown; error?: string };
  if (settings.provider === 'ollama') {
    result = await generateWithOllama(prompt, 'npc', settings.ollamaUrl, settings.ollamaModel);
  } else if (settings.provider === 'google') {
    result = await generateWithGoogle(prompt, 'npc', settings.googleApiKey, settings.googleModel);
  } else {
    const { data, error } = await supabase.functions.invoke('generate-content', { body: { prompt, contentType: 'npc' } });
    if (error) throw new Error(error.message || 'Generation failed.');
    result = data ?? {};
  }
  if (result.error) throw new Error(result.error);
  if (!result.parsed) throw new Error('No valid opponent returned. Try again or add one manually.');
  return result.parsed;
}
