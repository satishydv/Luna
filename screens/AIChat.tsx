
import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MotionWrapper from '../components/MotionWrapper';
import { getChatResponse } from '../services/geminiService';
import { Colors, Typography } from '../constants/theme';
import { useColorScheme } from 'react-native';

const AIChat: React.FC = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme];

  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([
    { role: 'ai', text: "Hello! I'm Luna. How can I help you understand your cycle today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    try {
      const response = await getChatResponse(userText);
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, loading]);

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
      keyboardVerticalOffset={100}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text, fontFamily: Typography.display.extraBold }]}>Luna Assistant</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>Ask anything about your health</Text>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((m, i) => (
          <MotionWrapper key={i} type={m.role === 'user' ? 'slide-in-right' : 'fade-up'} delay={0} style={[
            styles.messageWrapper,
            { alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start' }
          ]}>
            <View style={[
              styles.messageBubble,
              m.role === 'user' 
                ? { backgroundColor: '#7c3aed' } 
                : { backgroundColor: theme.cardAlt, borderWidth: 1, borderColor: theme.border }
            ]}>
              <Text style={[
                styles.messageText,
                { color: m.role === 'user' ? '#fff' : theme.text, fontFamily: Typography.sans.medium }
              ]}>
                {m.text}
              </Text>
            </View>
          </MotionWrapper>
        ))}
        {loading && (
          <View style={styles.loadingWrapper}>
            <View style={[styles.messageBubble, { backgroundColor: theme.cardAlt, borderWidth: 1, borderColor: theme.border, paddingVertical: 12 }]}>
              <ActivityIndicator size="small" color={theme.textMuted} />
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.inputContainer, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
        <TextInput 
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleSend}
          placeholder="Ask Luna..."
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { color: theme.text, fontFamily: Typography.sans.medium }]}
          multiline={false}
        />
        <TouchableOpacity 
          onPress={handleSend}
          style={[styles.sendBtn, { backgroundColor: theme.accent }]}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-up" size={24} color="#000" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    paddingTop: 32,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -1,
    fontFamily: 'Syne-ExtraBold',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    paddingBottom: 24,
    gap: 16,
  },
  messageWrapper: {
    maxWidth: '85%',
  },
  messageBubble: {
    padding: 16,
    borderRadius: 24,
  },
  messageText: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  loadingWrapper: {
    alignSelf: 'flex-start',
    maxWidth: 60,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    borderRadius: 32,
    borderWidth: 1,
    marginBottom: 110, // Avoid bottom nav
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AIChat;
