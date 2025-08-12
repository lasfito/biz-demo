import Layout from '@/components/Layout';
import { ThemedText } from '@/components/themed/ThemedText';
import { ThemedView } from '@/components/themed/ThemedView';

export default function TabTwoScreen() {
  return (
   <Layout>
    <ThemedView>
    <ThemedText>
      This route displays different content between platforms.
    </ThemedText>
    <ThemedText>
This is the NATIVE version
    </ThemedText>
    </ThemedView>
   </Layout>
  );
}

