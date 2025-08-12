import "server-only";

import { Image, Text, View } from 'react-native';

interface PokemonProps {
  pokemonId: number;
}

// Server component
export async function Pokemon({ pokemonId }: PokemonProps) {
  console.log("Fetching Pokemon with ID:", pokemonId);
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`, {
    cache: 'no-store',
  });
  const json = await res.json();
  return (
    <View style={{ padding: 8, borderWidth: 1 }}>
      <Text style={{ fontWeight: 'bold', fontSize: 24 }}>{json.name}</Text>
      <Image source={{ uri: json.sprites.front_default }} style={{ width: 100, height: 100 }} />

      {json.abilities.map((ability:any) => (
        <Text key={ability.ability.name}>- {ability.ability.name}</Text>
      ))}
    </View>
  );
}
