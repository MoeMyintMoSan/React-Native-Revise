import { useState } from "react";
import { StyleSheet, ScrollView, View, Pressable, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Image} from "expo-image";
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';

export default function OCRTutorialScreen() {
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [extractedText, setExtractedText] = useState<string>('');
    const [isProcessing, setIsProcessing] = useState(false);

    const requestPermission = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if ( status !== 'granted') {
            Alert.alert('Permission required', 'Permission to access media library is required!');
            return false;
        }
        return true;
    };

    const pickImage = async () => {
        const hasPermission = await requestPermission();
        if (!hasPermission) return;

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 1,
        });

        if(!result.canceled) {
            setSelectedImage(result.assets[0].uri);
            setExtractedText('');
        }
    };

    const processImage = async () => {
        if (!selectedImage) {
            Alert.alert('No image selected', 'Please select an image first.');
            return;
        }

        setIsProcessing(true);

        setTimeout(() => {
            setExtractedText('OCR processing will be implemented here...');
            setIsProcessing(false);
        }, 1000);
    };
    return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={{ fontFamily: Fonts.rounded }}>
          OCR Tutorial 
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Learn React Native + OCR Integration
        </ThemedText>
      </ThemedView>


      {/* Image Picker Demo */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Image Selection
        </ThemedText>
        
        <Pressable 
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed
          ]}
          onPress={pickImage}
        >
          <ThemedText style={styles.buttonText}>
            Pick Image from Gallery
          </ThemedText>
        </Pressable>

        {selectedImage && (
          <View style={styles.imageContainer}>
            <Image 
              source={{ uri: selectedImage }} 
              style={styles.image}
              contentFit="contain"
            />
          </View>
        )}
      </ThemedView>

      {/* OCR Section */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          OCR Processing
        </ThemedText>
        
        <ThemedText style={styles.text}>
          <ThemedText type="defaultSemiBold">Popular React Native OCR Libraries:</ThemedText>
        </ThemedText>
        <View style={styles.bulletList}>
          <ThemedText style={styles.bullet}>
            • <ThemedText type="defaultSemiBold">react-native-text-recognition</ThemedText> - ML Kit based
          </ThemedText>
          <ThemedText style={styles.bullet}>
            • <ThemedText type="defaultSemiBold">react-native-vision-camera + OCR plugin</ThemedText> - Real-time
          </ThemedText>
          <ThemedText style={styles.bullet}>
            • <ThemedText type="defaultSemiBold">Tesseract.js</ThemedText> - Web-based OCR
          </ThemedText>
          <ThemedText style={styles.bullet}>
            • <ThemedText type="defaultSemiBold">Google Cloud Vision API</ThemedText> - Cloud-based
          </ThemedText>
        </View>

        <Pressable 
          style={({ pressed }) => [
            styles.button,
            styles.buttonSecondary,
            pressed && styles.buttonPressed,
            !selectedImage && styles.buttonDisabled
          ]}
          onPress={processImage}
          disabled={!selectedImage || isProcessing}
        >
          <ThemedText style={styles.buttonText}>
            {isProcessing ? 'Processing...' : 'Extract Text (OCR)'}
          </ThemedText>
        </Pressable>

        {extractedText ? (
          <ThemedView style={styles.resultContainer}>
            <ThemedText type="defaultSemiBold">Extracted Text:</ThemedText>
            <ThemedText style={styles.extractedText}>{extractedText}</ThemedText>
          </ThemedView>
        ) : null}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    gap: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  section: {
    padding: 20,
    gap: 12,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  text: {
    lineHeight: 24,
  },
  bulletList: {
    gap: 8,
    paddingLeft: 8,
  },
  bullet: {
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonSecondary: {
    backgroundColor: '#34C759',
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonDisabled: {
    backgroundColor: '#8E8E93',
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  imageContainer: {
    marginTop: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F2F2F7',
  },
  image: {
    width: '100%',
    height: 300,
  },
  resultContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    gap: 8,
  },
  extractedText: {
    lineHeight: 22,
    fontFamily: Fonts.mono,
  },
});
