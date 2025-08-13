"use server";
import { Pokemon } from "@/components/server/Pokemon";
import {
  ServerMiddlewareChain,
  createServerMiddlewareContext,
  serverErrorTrackingMiddleware,
  serverLoggingMiddleware,
} from '@/middleware/server-middleware';

interface JWTPayload {
  role?: string;
  [key: string]: any;
}

function base64UrlDecode(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return Buffer.from(padded, 'base64').toString('utf-8');
}

function decodeJWT(jwt: string): JWTPayload | null {
  try {
    const parts = jwt.split('.');
    if (parts.length === 3) {
      // Standard JWT: header.payload.signature (base64url)
      const decodedPayload = base64UrlDecode(parts[1]);
      return JSON.parse(decodedPayload);
    } else if (parts.length === 2) {
      // App token: payload.signature (base64)
      const decodedPayload = Buffer.from(parts[0], 'base64').toString('utf-8');
      return JSON.parse(decodedPayload);
    } else {
      // Token format validation (server-side)
      return null;
    }
  } catch (error) {
    console.error("Error decoding JWT:", error);
    return null;
  }
}

export default async function renderPokemon({ jwt }: { jwt: string }) {  
  // JWT received from client (server-side processing)

  const payload = decodeJWT(jwt);
  const userRole = payload?.role || 'user';

  // User role determined (server-side processing)

  const pokemonId = userRole === 'admin' ? 150 : 25; // Mewtwo or Pikachu
  return <Pokemon key={`pk-${pokemonId}`} pokemonId={pokemonId} />;
}


// Helper server action for client components: returns only the pokemonId
export async function getPokemonIdByToken({ jwt }: { jwt: string }): Promise<number> {
  try {
    const payload = decodeJWT(jwt);
    const userRole = payload?.role || 'user';
    const pokemonId = userRole === 'admin' ? 150 : 25;
    // Pokemon ID determined by user role (server-side processing)
    return pokemonId;
  } catch (e) {
    console.error("getPokemonIdByToken error:", e);
    return 25; // safe default
  }
}

/**
 * Enhanced renderPokemon with server-safe middleware
 */
export async function renderPokemonWithMiddleware({ jwt }: { jwt: string }) {
  try {
    const chain = ServerMiddlewareChain.create<{ jwt: string }, JSX.Element>()
      .use(serverLoggingMiddleware('renderPokemon', { level: 'info' }))
      .use(serverErrorTrackingMiddleware('renderPokemon'));

    const context = createServerMiddlewareContext({ jwt });
    
    const result = await chain.execute(context);
    
    if (result.success) {
      return renderPokemon({ jwt });
    }
    
    console.error('Middleware validation failed:', result.error);
    return <Pokemon key={`pk-error`} pokemonId={25} />; // fallback to Pikachu
  } catch (error) {
    console.error('Error rendering Pokemon with middleware:', error);
    return <Pokemon key={`pk-error`} pokemonId={25} />;
  }
}

/**
 * Enhanced getPokemonIdByToken with server-safe middleware
 */
export async function getPokemonIdByTokenWithMiddleware({ jwt }: { jwt: string }): Promise<number> {
  try {
    const chain = ServerMiddlewareChain.create<{ jwt: string }, number>()
      .use(serverLoggingMiddleware('getPokemonId', { level: 'debug' }))
      .use(serverErrorTrackingMiddleware('getPokemonId'));

    const context = createServerMiddlewareContext({ jwt });
    
    const result = await chain.execute(context);
    
    if (result.success) {
      return getPokemonIdByToken({ jwt });
    }
    
    console.error('Middleware validation failed:', result.error);
    return 25; // safe default
  } catch (error) {
    console.error('Error getting Pokemon ID with middleware:', error);
    return 25; // safe default
  }
}

