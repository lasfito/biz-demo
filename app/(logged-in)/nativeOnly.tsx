import Layout from "@/components/Layout";
import { Platform, Text } from "react-native";

export default function WebOnly() {

const isWeb = Platform.OS === "web";

if(!isWeb){
    return (<Layout>
        <Text> native-only route</Text>
    </Layout>)
}
  return (
null
  );
}

