"use server";
import { Pokemon } from "@/components/server/Pokemon";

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
      console.log("Invalid token format (expected 2 or 3 parts)");
      return null;
    }
  } catch (error) {
    console.error("Error decoding JWT:", error);
    return null;
  }
}

export default async function renderPokemon({ jwt }: { jwt: string }) {  
  console.log("jwt from client", jwt);

  const payload = decodeJWT(jwt);
  const userRole = payload?.role || 'user';

  console.log("User role:", userRole);

  const pokemonId = userRole === 'admin' ? 150 : 25; // Mewtwo or Pikachu
  return <Pokemon key={`pk-${pokemonId}`} pokemonId={pokemonId} />;
}

// Helper server action for client components: returns only the pokemonId
export async function getPokemonIdByToken({ jwt }: { jwt: string }): Promise<number> {
  try {
    const payload = decodeJWT(jwt);
    const userRole = payload?.role || 'user';
    const pokemonId = userRole === 'admin' ? 150 : 25;
    console.log("getPokemonIdByToken → role:", userRole, "pokemonId:", pokemonId);
    return pokemonId;
  } catch (e) {
    console.error("getPokemonIdByToken error:", e);
    return 25; // safe default
  }
}
