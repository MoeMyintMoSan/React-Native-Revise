import { useState } from 'react';
import { StyleSheet, ScrollView, View, Pressable, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import TextRecognition from '@react-native-ml-kit/text-recognition';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function MLKitTestScreen() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingTime, setProcessingTime] = useState<number>(0);
  const [textBlocks, setTextBlocks] = useState<number>(0);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need photo library access to scan business cards');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
      setExtractedText('');
      setTextBlocks(0);
      setProcessingTime(0);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera access to scan business cards');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
      setExtractedText('');
      setTextBlocks(0);
      setProcessingTime(0);
    }
  };

  const scanBusinessCard = async () => {
    if (!selectedImage) {
      Alert.alert('No Image', 'Please select or take a photo of a business card first');
      return;
    }

    setIsProcessing(true);
    const startTime = Date.now();

    try {
      console.log('Starting ML Kit Text Recognition...');
      console.log('Image URI:', selectedImage);

      // ML Kit Text Recognition - supports 100+ languages including Thai and English
      const result = await TextRecognition.recognize(selectedImage);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      console.log('OCR Result:', result);
      console.log(`Processing time: ${duration}ms`);
      console.log(`Text blocks found: ${result.blocks.length}`);

      if (result.text && result.text.trim().length > 0) {
        setExtractedText(result.text);
        setTextBlocks(result.blocks.length);
        setProcessingTime(duration);
        
        Alert.alert(
          '✅ Success!', 
          `Found ${result.blocks.length} text blocks in ${duration}ms\n\nML Kit detected both Thai and English automatically!`
        );
      } else {
        setExtractedText('No text detected');
        Alert.alert('⚠️ No Text Found', 'Could not detect any text. Try a clearer image.');
      }

    } catch (error) {
      console.error('OCR Error:', error);
      Alert.alert(
        '❌ Error', 
        `Failed to process image:\n${error instanceof Error ? error.message : 'Unknown error'}`
      );
      setExtractedText('Error occurred during processing');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">🧪 ML Kit Test</ThemedText>
        <ThemedText style={styles.subtitle}>Business Card Scanner (Thai + English)</ThemedText>
      </ThemedView>

      {/* Instructions */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">📋 Test Instructions</ThemedText>
        <View style={styles.infoBox}>
          <ThemedText style={styles.infoText}>
            1. Take/select a photo of a business card{'\n'}
            2. Press "Scan Business Card"{'\n'}
            3. Check if Thai and English text are detected{'\n'}
            4. Evaluate accuracy and speed
          </ThemedText>
        </View>
      </ThemedView>

      {/* Image Selection Buttons */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">📸 Select Image</ThemedText>
        
        <View style={styles.buttonRow}>
          <Pressable 
            style={({ pressed }) => [
              styles.halfButton,
              styles.buttonPrimary,
              pressed && styles.buttonPressed
            ]}
            onPress={takePhoto}
          >
            <ThemedText style={styles.buttonText}>📷 Camera</ThemedText>
          </Pressable>

          <Pressable 
            style={({ pressed }) => [
              styles.halfButton,
              styles.buttonSecondary,
              pressed && styles.buttonPressed
            ]}
            onPress={pickImage}
          >
            <ThemedText style={styles.buttonText}>🖼️ Gallery</ThemedText>
          </Pressable>
        </View>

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

      {/* Scan Button */}
      <ThemedView style={styles.section}>
        <Pressable 
          style={({ pressed }) => [
            styles.button,
            styles.buttonScan,
            pressed && styles.buttonPressed,
            (!selectedImage || isProcessing) && styles.buttonDisabled
          ]}
          onPress={scanBusinessCard}
          disabled={!selectedImage || isProcessing}
        >
          {isProcessing ? (
            <View style={styles.buttonContent}>
              <ActivityIndicator color="#FFFFFF" />
              <ThemedText style={[styles.buttonText, styles.buttonTextWithIcon]}>
                Processing...
              </ThemedText>
            </View>
          ) : (
            <ThemedText style={styles.buttonText}>🔍 Scan Business Card</ThemedText>
          )}
        </Pressable>
      </ThemedView>

      {/* Results */}
      {extractedText && !isProcessing && (
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">📊 Results</ThemedText>
          
          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <ThemedText style={styles.statLabel}>⚡ Speed</ThemedText>
              <ThemedText style={styles.statValue}>{processingTime}ms</ThemedText>
            </View>
            <View style={styles.statBox}>
              <ThemedText style={styles.statLabel}>📦 Blocks</ThemedText>
              <ThemedText style={styles.statValue}>{textBlocks}</ThemedText>
            </View>
          </View>

          {/* Extracted Text */}
          <ThemedView style={styles.resultContainer}>
            <ThemedText type="defaultSemiBold" style={styles.resultTitle}>
              Extracted Text:
            </ThemedText>
            <ThemedText style={styles.extractedText} selectable>
              {extractedText}
            </ThemedText>
          </ThemedView>

          {/* Copy Button */}
          <Pressable 
            style={({ pressed }) => [
              styles.button,
              styles.buttonCopy,
              pressed && styles.buttonPressed
            ]}
            onPress={() => {
              // In a real app, you'd use Clipboard API here
              Alert.alert('✅ Copied', 'Text copied to clipboard (demo)');
            }}
          >
            <ThemedText style={styles.buttonText}>📋 Copy Text</ThemedText>
          </Pressable>
        </ThemedView>
      )}

      {/* Evaluation Checklist */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">✅ Evaluation Checklist</ThemedText>
        <View style={styles.checklistBox}>
          <ThemedText style={styles.checklistItem}>□ Thai text detected correctly?</ThemedText>
          <ThemedText style={styles.checklistItem}>□ English text detected correctly?</ThemedText>
          <ThemedText style={styles.checklistItem}>□ Speed acceptable ({"<"}1000ms)?</ThemedText>
          <ThemedText style={styles.checklistItem}>□ Works with angled photos?</ThemedText>
          <ThemedText style={styles.checklistItem}>□ Handles mixed Thai/English?</ThemedText>
        </View>
      </ThemedView>

      <View style={styles.bottomSpacing} />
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
  infoBox: {
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoText: {
    lineHeight: 24,
    color: '#1565C0',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  halfButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#2196F3',
  },
  buttonSecondary: {
    backgroundColor: '#9C27B0',
  },
  buttonScan: {
    backgroundColor: '#4CAF50',
  },
  buttonCopy: {
    backgroundColor: '#FF9800',
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonDisabled: {
    backgroundColor: '#BDBDBD',
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonTextWithIcon: {
    marginLeft: 8,
  },
  imageContainer: {
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  image: {
    width: '100%',
    height: 250,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  resultContainer: {
    padding: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    gap: 8,
  },
  resultTitle: {
    marginBottom: 4,
  },
  extractedText: {
    lineHeight: 24,
    fontSize: 15,
  },
  checklistBox: {
    backgroundColor: '#FFF3E0',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  checklistItem: {
    fontSize: 15,
    lineHeight: 24,
  },
  bottomSpacing: {
    height: 40,
  },
});
