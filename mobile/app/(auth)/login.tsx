import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useAuth } from '@/src/auth/AuthContext';
import { errorMessage } from '@/src/api/client';
import { BrandMark, Button, Field, Notice, Screen } from '@/src/components/ui';
import { theme } from '@/src/theme';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    if (!email.includes('@') || password.length < 8) {
      setError('Enter the email and password for your BetterChoice account.');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 72 }} keyboardShouldPersistTaps="handled">
          <BrandMark />
          <Text style={{ fontSize: 28, fontWeight: '800', color: theme.ink, marginBottom: 6 }}>Welcome back</Text>
          <Text style={{ color: theme.muted, marginBottom: 22, lineHeight: 20 }}>
            Sign in to compare prices, save products, and set target alerts.
          </Text>
          {error ? <Notice message={error} /> : null}
          <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@email.com" keyboardType="email-address" />
          <Field label="Password" value={password} onChangeText={setPassword} placeholder="Your password" secureTextEntry />
          <Button label="Sign in" onPress={submit} loading={loading} />
          <Link href="/(auth)/register" style={{ marginTop: 18, color: theme.primary, fontWeight: '700', textAlign: 'center' }}>
            Create an account
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
