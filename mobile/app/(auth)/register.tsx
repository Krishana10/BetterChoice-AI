import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useAuth } from '@/src/auth/AuthContext';
import { errorMessage } from '@/src/api/client';
import { BrandMark, Button, Field, Notice, Screen } from '@/src/components/ui';
import { theme } from '@/src/theme';

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

export default function RegisterScreen() {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    if (fullName.trim().length < 2 || !email.includes('@') || !PASSWORD_RULE.test(password)) {
      setError('Use your name, a valid email, and a password with upper, lower, number, and @$!%*?&.');
      return;
    }
    setLoading(true);
    try {
      await register(fullName, email, password);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 64 }} keyboardShouldPersistTaps="handled">
          <BrandMark />
          <Text style={{ fontSize: 28, fontWeight: '800', color: theme.ink, marginBottom: 6 }}>Create account</Text>
          <Text style={{ color: theme.muted, marginBottom: 22, lineHeight: 20 }}>
            One account works for the web app and this Android assistant.
          </Text>
          {error ? <Notice message={error} /> : null}
          <Field label="Full name" value={fullName} onChangeText={setFullName} placeholder="Your name" autoCapitalize="words" />
          <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@email.com" keyboardType="email-address" />
          <Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureTextEntry />
          <Button label="Create account" onPress={submit} loading={loading} />
          <Link href="/(auth)/login" style={{ marginTop: 18, color: theme.primary, fontWeight: '700', textAlign: 'center' }}>
            I already have an account
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
