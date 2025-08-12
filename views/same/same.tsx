import renderPokemon from '@/actions/render-pokemon';
import Layout from '@/components/Layout';
import { Suspense } from 'react';
import { Text } from 'react-native';

export default function ViewSame() {
  return (
   <Layout>
    <Suspense
    fallback={<Text>Loading</Text>}
    >

{renderPokemon({jwt:"123"})}

    </Suspense>
   </Layout>
  );
}

