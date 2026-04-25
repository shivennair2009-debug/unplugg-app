import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View, TextInput, ScrollView, Pressable } from 'react-native';

import { LiquidGlassButton, LiquidGlassPanel } from '@/components/liquid-glass';
import { ScreenShell } from '@/components/screen-shell';
import { Colors, Fonts } from '@/constants/theme';
import { useAppState } from '@/providers/app-state';

export default function LettersScreen() {
  const { futureSelfLetter, setFutureSelfLetter } = useAppState();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(futureSelfLetter);

  function handleSave() {
    setFutureSelfLetter(draft);
    setIsEditing(false);
  }

  return (
    <ScreenShell>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons color={Colors.light.text} name="chevron-left" size={28} />
        </Pressable>
        <Text style={styles.title}>Future Self</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <LiquidGlassPanel style={styles.letterCard}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons color="#C19B76" name="email-outline" size={24} />
            <Text style={styles.cardTitle}>Letter to my future self</Text>
          </View>
          
          {isEditing ? (
            <TextInput
              multiline
              value={draft}
              onChangeText={setDraft}
              style={styles.input}
              placeholder="Write your reasons for focus here..."
              autoFocus
            />
          ) : (
            <Text style={styles.letterText}>{futureSelfLetter}</Text>
          )}

          <View style={styles.divider} />
          
          <Text style={styles.quote}>
            "The best way to predict your future is to create it."
          </Text>
        </LiquidGlassPanel>

        <View style={styles.infoBox}>
          <MaterialCommunityIcons color={Colors.light.accent} name="information-outline" size={20} />
          <Text style={styles.infoText}>
            This message will be shown to you during moments of relapse to help you reconnect with your purpose.
          </Text>
        </View>

        <View style={styles.footer}>
          {isEditing ? (
            <View style={styles.buttonRow}>
              <LiquidGlassButton 
                label="Cancel" 
                onPress={() => {
                  setDraft(futureSelfLetter);
                  setIsEditing(false);
                }} 
                style={[styles.button, { backgroundColor: 'transparent' }]} 
              />
              <LiquidGlassButton label="Save Letter" onPress={handleSave} style={styles.button} />
            </View>
          ) : (
            <LiquidGlassButton label="Update Letter" onPress={() => setIsEditing(true)} style={styles.button} />
          )}
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  backButton: {
    padding: 4,
  },
  title: {
    color: Colors.light.text,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  content: {
    paddingTop: 20,
    gap: 20,
    paddingBottom: 40,
  },
  letterCard: {
    padding: 24,
    gap: 20,
    minHeight: 400,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardTitle: {
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  input: {
    color: Colors.light.text,
    fontSize: 18,
    lineHeight: 28,
    fontFamily: Fonts.serif,
    minHeight: 200,
    textAlignVertical: 'top',
  },
  letterText: {
    color: Colors.light.text,
    fontSize: 18,
    lineHeight: 28,
    fontFamily: Fonts.serif,
    fontStyle: 'italic',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.hairline,
    marginVertical: 10,
  },
  quote: {
    color: Colors.light.muted,
    fontSize: 14,
    textAlign: 'center',
    fontFamily: Fonts.sans,
  },
  infoBox: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#E9F5EF',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 103, 79, 0.1)',
  },
  infoText: {
    flex: 1,
    color: '#00674F',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  footer: {
    marginTop: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
  },
});
