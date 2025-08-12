import { getAuthToken } from '@/actions/auth';
import renderPokemon from '@/actions/render-pokemon';
import Layout from '@/components/Layout';
import { Suspense, useEffect, useState } from 'react';
import { Text, View } from 'react-native';

export default function ViewSame() {
  const [jwt, setJwt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const token = await getAuthToken();
        if (mounted) setJwt(token);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);
  
  return (
   <Layout>
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16 }}>
        Pokemon based on your role
      </Text>

      {loading && <Text>Loading session...</Text>}
      {!loading && !jwt && (
        <Text>No session found. Please login.</Text>
      )}

      {!loading && jwt && (
        <Suspense fallback={<Text>Loading Pokemon...</Text>}>
          {renderPokemon({ jwt })}
        </Suspense>
      )}
    </View>
   </Layout>
  );
}

