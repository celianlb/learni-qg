import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

/**
 * Broadcast un événement sur un channel Supabase
 */
export async function broadcastEvent(channel: string, event: string, payload: unknown) {
  const ch = supabase.channel(channel);

  await ch.send({
    type: "broadcast",
    event,
    payload,
  });

  await ch.unsubscribe();
}

/**
 * Crée une signature pour un channel privé
 * (utilisé côté client pour s'authentifier sur le channel)
 */
export async function signChannel(userId: string, channelName: string): Promise<string> {
  // Implémentation simplifiée : retourne un token signé
  // En production, utilise un JWT signé avec une clé secrète
  const crypto = await import("crypto");
  const hmac = crypto.createHmac("sha256", env.SUPABASE_SERVICE_ROLE_KEY);
  hmac.update(`${userId}:${channelName}`);
  return hmac.digest("hex");
}
