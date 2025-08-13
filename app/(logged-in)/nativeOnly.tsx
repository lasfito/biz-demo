import Layout from "@/components/Layout";
import Button from "@/components/ui/Button/";
import * as WebBrowser from 'expo-web-browser';
import { useState } from "react";
import { Alert, Modal, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { WebView } from 'react-native-webview';

// Mock In-App Browser Component
const MockInAppBrowser = ({ 
  visible, 
  onClose, 
  url = 'https://google.com',
  title = 'Browser'
}: {
  visible: boolean;
  onClose: () => void;
  url?: string;
  title?: string;
}) => {
  const [webViewRef, setWebViewRef] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [currentUrl, setCurrentUrl] = useState(url);



  const handleNavigationStateChange = (navState: any) => {
    setCanGoBack(navState.canGoBack);
    setCanGoForward(navState.canGoForward);
    setCurrentUrl(navState.url);
  };

  const goBack = () => {
    if (webViewRef && canGoBack) {
      webViewRef.goBack();
    }
  };

  const goForward = () => {
    if (webViewRef && canGoForward) {
      webViewRef.goForward();
    }
  };

  const refresh = () => {
    if (webViewRef) {
      webViewRef.reload();
    }
  };



  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        {/* Browser Header */}
        <View style={styles.browserHeader}>
          <View style={styles.browserControls}>
            <TouchableOpacity onPress={goBack} disabled={!canGoBack} style={[styles.browserButton, !canGoBack && styles.disabledButton]}>
              <Text style={[styles.browserButtonText, !canGoBack && styles.disabledButtonText]}>←</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={goForward} disabled={!canGoForward} style={[styles.browserButton, !canGoForward && styles.disabledButton]}>
              <Text style={[styles.browserButtonText, !canGoForward && styles.disabledButtonText]}>→</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={refresh} style={styles.browserButton}>
              <Text style={styles.browserButtonText}>🔄</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.browserTitle}>
            <Text style={styles.browserTitleText} numberOfLines={1}>{title}</Text>
          </View>
          
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>



        {/* WebView */}
        <View style={styles.modalWebViewContainer}>
          <WebView
            ref={setWebViewRef}
            source={{ uri: currentUrl }}
            style={styles.modalWebView}
            startInLoadingState={true}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onNavigationStateChange={handleNavigationStateChange}
            userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1"
          />
          {loading && (
            <View style={styles.loadingOverlay}>
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          )}
        </View>


      </SafeAreaView>
    </Modal>
  );
};

export default function NativeOnly() {
  const [showWebView, setShowWebView] = useState(false);
  const [webViewRef, setWebViewRef] = useState<any>(null);
  const [webViewLoading, setWebViewLoading] = useState(false);
  const [webViewError, setWebViewError] = useState<string | null>(null);
  const [injectedScripts, setInjectedScripts] = useState<string[]>([]);
  const [showMockBrowser, setShowMockBrowser] = useState(false);
  const [browserOptions, setBrowserOptions] = useState({
    // iOS-specific options
    preferredBarTintColor: '#ffffff',
    preferredControlTintColor: '#000000',
    dismissButtonStyle: 'done' as 'done' | 'close' | 'cancel',
    
    // Android-specific options
    toolbarColor: '#ffffff',
    controlsColor: '#000000',
    
    // Cross-platform options
    showTitle: true,
    enableDefaultShare: true,
    enableDefaultShareMenu: true,
    readerMode: false,
    
    // Additional iOS options
    enableBarCollapsing: false,
    showInRecents: true,
  });

  const isWeb = Platform.OS === "web";

  if (isWeb) {
    return null;
  }

  // Web browser functions with customization
  const openInAppBrowser = async (customOptions = {}) => {
    try {
      // Create platform-specific options
      const baseOptions = { ...browserOptions };
      const mergedOptions = { ...baseOptions, ...customOptions };
      
      // Filter options based on platform
      const platformOptions: any = {};
      
      if (Platform.OS === 'ios') {
        // iOS-specific options
        if (mergedOptions.preferredBarTintColor) {
          platformOptions.preferredBarTintColor = mergedOptions.preferredBarTintColor;
        }
        if (mergedOptions.preferredControlTintColor) {
          platformOptions.preferredControlTintColor = mergedOptions.preferredControlTintColor;
        }
        if (mergedOptions.dismissButtonStyle) {
          platformOptions.dismissButtonStyle = mergedOptions.dismissButtonStyle;
        }
        if (mergedOptions.enableBarCollapsing !== undefined) {
          platformOptions.enableBarCollapsing = mergedOptions.enableBarCollapsing;
        }
        if (mergedOptions.showInRecents !== undefined) {
          platformOptions.showInRecents = mergedOptions.showInRecents;
        }
      } else if (Platform.OS === 'android') {
        // Android-specific options
        if (mergedOptions.toolbarColor) {
          platformOptions.toolbarColor = mergedOptions.toolbarColor;
        }
        if (mergedOptions.controlsColor) {
          platformOptions.controlsColor = mergedOptions.controlsColor;
        }
        if (mergedOptions.showTitle !== undefined) {
          platformOptions.showTitle = mergedOptions.showTitle;
        }
        if (mergedOptions.enableDefaultShare !== undefined) {
          platformOptions.enableDefaultShare = mergedOptions.enableDefaultShare;
        }
        if (mergedOptions.enableDefaultShareMenu !== undefined) {
          platformOptions.enableDefaultShareMenu = mergedOptions.enableDefaultShareMenu;
        }
        if (mergedOptions.readerMode !== undefined) {
          platformOptions.readerMode = mergedOptions.readerMode;
        }
      }

      console.log(`Opening browser on ${Platform.OS} with options:`, platformOptions);
      console.log('All browser options:', browserOptions);
      console.log('Custom options:', customOptions);
      
      const result = await WebBrowser.openBrowserAsync('https://google.com', platformOptions);
      console.log('Browser result:', result);
      
      if (result.type === 'success') {
        Alert.alert('Success', 'Browser closed successfully');
      } else if (result.type === WebBrowser.WebBrowserResultType.CANCEL) {
        Alert.alert('Cancelled', 'Browser was cancelled');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open in-app browser');
      console.error('Browser error:', error);
    }
  };

  const openWithCustomTheme = (theme: 'light' | 'dark' | 'blue' | 'green') => {
    const themes = {
      light: Platform.OS === 'ios' ? {
        preferredBarTintColor: '#ffffff',
        preferredControlTintColor: '#000000',
      } : {
        toolbarColor: '#ffffff',
        controlsColor: '#000000',
      },
      dark: Platform.OS === 'ios' ? {
        preferredBarTintColor: '#000000',
        preferredControlTintColor: '#ffffff',
      } : {
        toolbarColor: '#000000',
        controlsColor: '#ffffff',
      },
      blue: Platform.OS === 'ios' ? {
        preferredBarTintColor: '#2196f3',
        preferredControlTintColor: '#ffffff',
      } : {
        toolbarColor: '#2196f3',
        controlsColor: '#ffffff',
      },
      green: Platform.OS === 'ios' ? {
        preferredBarTintColor: '#4caf50',
        preferredControlTintColor: '#ffffff',
      } : {
        toolbarColor: '#4caf50',
        controlsColor: '#ffffff',
      },
    };

    openInAppBrowser(themes[theme]);
  };

  // Test different browser configurations
  const testBrowserConfigurations = () => {
    const configs = [
      {
        name: 'Minimal Config',
        options: {}
      },
      {
        name: 'iOS Style (if iOS)',
        options: Platform.OS === 'ios' ? {
          preferredBarTintColor: '#ff0000',
          preferredControlTintColor: '#ffffff',
          dismissButtonStyle: 'close'
        } : {
          toolbarColor: '#ff0000',
          controlsColor: '#ffffff'
        }
      },
      {
        name: 'Android Style (if Android)',
        options: Platform.OS === 'android' ? {
          toolbarColor: '#00ff00',
          controlsColor: '#000000',
          showTitle: false
        } : {}
      },
      {
        name: 'Reader Mode',
        options: Platform.OS === 'android' ? {
          readerMode: true
        } : {}
      }
    ];

    Alert.alert(
      'Test Browser Configurations',
      'Choose a configuration to test:',
      configs.map((config, index) => ({
        text: config.name,
        onPress: () => {
          console.log(`Testing config: ${config.name}`, config.options);
          openInAppBrowser(config.options);
        }
      }))
    );
  };

  const toggleWebView = () => {
    setShowWebView(!showWebView);
  };

  const updateBrowserOption = (key: string, value: any) => {
    setBrowserOptions(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  // WebView JavaScript injection functions
  const injectJavaScript = (script: string) => {
    if (webViewRef) {
      webViewRef.injectJavaScript(script);
      setInjectedScripts(prev => [...prev, script]);
      Alert.alert('Success', 'JavaScript injected successfully!');
    } else {
      Alert.alert('Error', 'WebView not ready');
    }
  };

  const renameGoogleToGoogle2 = () => {
    const script = `
      (function() {
        // Find and replace all instances of "Google" with "Google2"
        const walker = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT,
          null,
          false
        );
        
        const textNodes = [];
        let node;
        while (node = walker.nextNode()) {
          textNodes.push(node);
        }
        
        textNodes.forEach(textNode => {
          if (textNode.textContent.includes('Google')) {
            textNode.textContent = textNode.textContent.replace(/Google/g, 'Google2');
          }
        });
        
        // Also update title
        if (document.title.includes('Google')) {
          document.title = document.title.replace(/Google/g, 'Google2');
        }
        
        // Update any Google logos or images
        const images = document.querySelectorAll('img[alt*="Google"], img[src*="google"]');
        images.forEach(img => {
          if (img.alt) img.alt = img.alt.replace(/Google/g, 'Google2');
        });
        
        console.log('Google renamed to Google2 successfully!');
      })();
    `;
    injectJavaScript(script);
  };

  const changeBackgroundColor = (color: string) => {
    const script = `
      document.body.style.backgroundColor = '${color}';
      console.log('Background color changed to ${color}');
    `;
    injectJavaScript(script);
  };

  const hideElements = (selector: string) => {
    const script = `
      const elements = document.querySelectorAll('${selector}');
      elements.forEach(el => {
        el.style.display = 'none';
      });
      console.log('Hidden ${selector} elements');
    `;
    injectJavaScript(script);
  };

  const addCustomElement = () => {
    const script = `
      const div = document.createElement('div');
      div.innerHTML = '<h2 style="color: red; text-align: center; padding: 20px; background: yellow; border: 2px solid red;">🚀 INJECTED BY REACT NATIVE! 🚀</h2>';
      div.style.position = 'fixed';
      div.style.top = '0';
      div.style.left = '0';
      div.style.right = '0';
      div.style.zIndex = '9999';
      document.body.appendChild(div);
      console.log('Custom element added!');
    `;
    injectJavaScript(script);
  };

  const getPageInfo = () => {
    const script = `
      const info = {
        title: document.title,
        url: window.location.href,
        elements: document.querySelectorAll('*').length,
        forms: document.querySelectorAll('form').length,
        links: document.querySelectorAll('a').length,
        images: document.querySelectorAll('img').length
      };
      window.ReactNativeWebView.postMessage(JSON.stringify({type: 'pageInfo', data: info}));
    `;
    injectJavaScript(script);
  };

  // WebView event handlers
  const handleWebViewLoadStart = () => {
    setWebViewLoading(true);
    setWebViewError(null);
  };

  const handleWebViewLoadEnd = () => {
    setWebViewLoading(false);
  };

  const handleWebViewError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    setWebViewError(nativeEvent.description);
    setWebViewLoading(false);
  };

  const handleWebViewMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'pageInfo') {
        Alert.alert('Page Info', 
          `Title: ${data.data.title}\n` +
          `URL: ${data.data.url}\n` +
          `Elements: ${data.data.elements}\n` +
          `Forms: ${data.data.forms}\n` +
          `Links: ${data.data.links}\n` +
          `Images: ${data.data.images}`
        );
      }
    } catch (error) {
      console.log('WebView message:', event.nativeEvent.data);
    }
  };

  return (
    <Layout>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>
          🌐 Native Web Browser Testing
        </Text>

        {/* Basic Browser Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 Basic In-App Browser</Text>
          <Text style={styles.description}>
            Test basic in-app browser functionality with Google.com
          </Text>
          
          <View style={styles.buttonRow}>
            <Button 
              title="🌐 Open Browser"
              onPress={() => openInAppBrowser()}
              variant="primary"
              size="md"
            />
            <Button 
              title="📱 Mock In-App Browser"
              onPress={() => setShowMockBrowser(true)}
              variant="primary"
              size="md"
            />
            <Button 
              title={showWebView ? "❌ Hide WebView" : "📱 Show WebView"}
              onPress={toggleWebView}
              variant="secondary"
              size="md"
            />
          </View>
          

          
          {/* WebView Section - Moved here */}
          
        </View>

        {showWebView && (
            <View style={styles.webViewSection}>
              
              
              {/* WebView Status */}
              {webViewLoading && (
                <View style={styles.statusContainer}>
                  <Text style={styles.statusText}>🔄 Loading WebView...</Text>
                </View>
              )}
              
              {webViewError && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>❌ Error: {webViewError}</Text>
                </View>
              )}
              
              {/* JavaScript Injection Controls */}
              <View style={styles.injectionSection}>
                <Text style={styles.subsectionTitle}>🔧 JavaScript Injection</Text>
                
                <View style={styles.buttonRow}>
                  <Button 
                    title="🔄 Rename Google → Google2"
                    onPress={renameGoogleToGoogle2}
                    variant="primary"
                    size="sm"
                  />

                </View>
                
                <View style={styles.buttonRow}>
                  <Button 
                    title="🎨 Red Background"
                    onPress={() => changeBackgroundColor('#ffcccc')}
                    variant="outline"
                    size="sm"
                  />
                  <Button 
                    title="🎨 Blue Background"
                    onPress={() => changeBackgroundColor('#cce5ff')}
                    variant="outline"
                    size="sm"
                  />
                </View>
                
                <View style={styles.buttonRow}>
                  <Button 
                    title="👻 Hide Images"
                    onPress={() => hideElements('img')}
                    variant="ghost"
                    size="sm"
                  />
                  <Button 
                    title="🚀 Add Custom Element"
                    onPress={addCustomElement}
                    variant="ghost"
                    size="sm"
                  />
                </View>
              </View>
              
              <View style={styles.webViewContainer}>
                <WebView 
                  ref={setWebViewRef}
                  source={{ uri: 'https://google.com' }}
                  style={styles.webView}
                  startInLoadingState={true}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                  allowsInlineMediaPlayback={true}
                  mediaPlaybackRequiresUserAction={false}
                  onLoadStart={handleWebViewLoadStart}
                  onLoadEnd={handleWebViewLoadEnd}
                  onError={handleWebViewError}
                  onMessage={handleWebViewMessage}
                  userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1"
                />
              </View>
              

            </View>
          )}

        {/* Theme Customization Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎨 Browser Theme Customization</Text>
          <Text style={styles.description}>
            Try different color themes for the in-app browser
          </Text>
          
          <View style={styles.buttonRow}>
            <Button 
              title="☀️ Light Theme"
              onPress={() => openWithCustomTheme('light')}
              variant="outline"
              size="sm"
            />
            <Button 
              title="🌙 Dark Theme"
              onPress={() => openWithCustomTheme('dark')}
              variant="outline"
              size="sm"
            />
          </View>
          
          <View style={styles.buttonRow}>
            <Button 
              title="🔵 Blue Theme"
              onPress={() => openWithCustomTheme('blue')}
              variant="outline"
              size="sm"
            />
            <Button 
              title="🟢 Green Theme"
              onPress={() => openWithCustomTheme('green')}
              variant="outline"
              size="sm"
            />
          </View>
        </View>

      

        {/* Dismiss Button Style Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>❌ Dismiss Button Style ({Platform.OS === 'ios' ? 'iOS Only' : 'Not Available'})</Text>
          <Text style={styles.description}>
            Choose how the dismiss button appears (iOS only)
          </Text>
          
          {Platform.OS === 'ios' ? (
            <View style={styles.buttonRow}>
              <Button 
                title="Done"
                onPress={() => openInAppBrowser({ dismissButtonStyle: 'done' })}
                variant="ghost"
                size="sm"
              />
              <Button 
                title="Close"
                onPress={() => openInAppBrowser({ dismissButtonStyle: 'close' })}
                variant="ghost"
                size="sm"
              />
              <Button 
                title="Cancel"
                onPress={() => openInAppBrowser({ dismissButtonStyle: 'cancel' })}
                variant="ghost"
                size="sm"
              />
            </View>
          ) : (
            <Text style={styles.platformNote}>
              Dismiss button style is only available on iOS
            </Text>
          )}
        </View>

        {/* Mock In-App Browser Modal */}
        <MockInAppBrowser
          visible={showMockBrowser}
          onClose={() => setShowMockBrowser(false)}
          url="https://google.com"
          title="Mock Browser"
        />

        {/* Test Different URLs Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔗 Test Different URLs in Mock Browser</Text>
          <Text style={styles.description}>
            Open different websites in the mock in-app browser
          </Text>
          
          <View style={styles.buttonRow}>
            <Button 
              title="🔍 Google"
              onPress={() => {
                setShowMockBrowser(true);
              }}
              variant="outline"
              size="sm"
            />
            <Button 
              title="📱 GitHub"
              onPress={() => {
                setShowMockBrowser(true);
              }}
              variant="outline"
              size="sm"
            />
            <Button 
              title="🌐 Stack Overflow"
              onPress={() => {
                setShowMockBrowser(true);
              }}
              variant="outline"
              size="sm"
            />
          </View>
          
          <Text style={styles.platformNote}>
            💡 Tip: The mock browser gives you full control over the WebView experience, including JavaScript injection and custom styling.
          </Text>
        </View>

      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#444',
  },
  description: {
    fontSize: 14,
    color: '#555',
    marginBottom: 12,
    lineHeight: 18,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  optionLabel: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  webViewContainer: {
    height: 500,
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginTop: 12,
  },
  webViewSection: {
    marginTop: 16,

    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  webView: {
    flex: 1,
  },
  statusContainer: {
    backgroundColor: '#e3f2fd',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#1976d2',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#c62828',
    textAlign: 'center',
  },
  injectionSection: {
    backgroundColor: '#f3e5f5',
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },

  optionsDisplay: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 6,
  },
  optionText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  platformNote: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
    textAlign: 'center',
  },
  // New styles for MockInAppBrowser
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'ios' ? 40 : 0, // Safe area for iOS
  },
  browserHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  browserControls: {
    flexDirection: 'row',
    gap: 10,
  },
  browserButton: {
    padding: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
  },
  browserButtonText: {
    fontSize: 20,
    color: '#333',
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledButtonText: {
    color: '#999',
  },
  browserTitle: {
    flex: 1,
    alignItems: 'center',
  },
  browserTitleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  browserUrlText: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  closeButton: {
    padding: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#333',
  },

  modalWebViewContainer: {
    flex: 1,
    position: 'relative',
  },
  modalWebView: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
    zIndex: 1,
  },
  loadingText: {
    fontSize: 18,
    color: '#333',
  },
  scriptsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#444',
  },
  scriptItem: {
    marginRight: 10,
  },

});

