"use server";
import { Pokemon } from "@/components/server/Pokemon";

export default async function renderPokemon({ jwt }:{jwt:string}) {  
  console.log("jwt from client", jwt);
  return <Pokemon />
}
