import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFindings } from '../hooks/useFindings';
import { useEngagements } from '../hooks/useEngagements';
import { Colors, Spacing, Radius, FontSize } from '../constants/theme';

const DRAFT_KEY = 'antcrowd_finding_draft';

interface FormData {
  engagementId: number;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'informational';
  cvss: string;
  cwe: string;
  assetPath: string;
  poc: string;
  remediation: string;
  evidenceUrl: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function SubmitFindingSheet({ visible, onClose }: Props) {
  const { engagements } = useEngagements();
  const { submitFinding } = useFindings();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const { control, handleSubmit, reset, watch, setValue, getValues } = useForm<FormData>({
    defaultValues: {
      engagementId: 0,
      title: '',
      severity: 'medium',
      cvss: '',
      cwe: '',
      assetPath: '',
      poc: '',
      remediation: '',
      evidenceUrl: '',
    },
  });

  // Auto-save draft
  useEffect(() => {
    const subscription = watch((values) => {
      AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  // Restore draft on open
  useEffect(() => {
    if (visible) {
      AsyncStorage.getItem(DRAFT_KEY).then((draft) => {
        if (draft) {
          try {
            const parsed = JSON.parse(draft);
            reset(parsed);
          } catch {}
        }
      });
    }
  }, [visible]);

  const onSubmit = async (data: FormData) => {
    if (!data.engagementId) {
      setError('Please select an engagement.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await submitFinding({
        engagementId: Number(data.engagementId),
        title: data.title,
        severity: data.severity,
        cvss: data.cvss,
        cwe: data.cwe,
        assetPath: data.assetPath,
        poc: data.poc,
        remediation: data.remediation,
        evidenceUrl: data.evidenceUrl,
      });
      setSuccess(true);
      reset();
      AsyncStorage.removeItem(DRAFT_KEY);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: Colors.bg.primary }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingTop: 60 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.lg }}>
            <Text style={{ color: Colors.text.primary, fontSize: FontSize.xl, fontWeight: '700' }}>Submit Finding</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={{ color: Colors.text.secondary, fontSize: FontSize.base }}>Cancel</Text>
            </TouchableOpacity>
          </View>

          {success && (
            <View style={{ backgroundColor: Colors.status.active + '20', padding: Spacing.md, borderRadius: Radius.sm, marginBottom: Spacing.md }}>
              <Text style={{ color: Colors.status.active, fontWeight: '600' }}>Finding submitted successfully!</Text>
            </View>
          )}
          {error && (
            <View style={{ backgroundColor: Colors.brand.muted, padding: Spacing.md, borderRadius: Radius.sm, marginBottom: Spacing.md }}>
              <Text style={{ color: Colors.brand.primary }}>{error}</Text>
            </View>
          )}

          {/* Engagement Picker */}
          <Text style={{ color: Colors.text.secondary, marginBottom: Spacing.xs, fontWeight: '600' }}>Engagement *</Text>
          <Controller
            control={control}
            name="engagementId"
            rules={{ required: true }}
            render={({ field: { onChange, value } }) => (
              <View style={{ backgroundColor: Colors.bg.secondary, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.bg.border, marginBottom: Spacing.md }}>
                <Picker
                  selectedValue={value}
                  onValueChange={onChange}
                  style={{ color: Colors.text.primary }}
                  dropdownIconColor={Colors.text.secondary}
                >
                  <Picker.Item label="Select engagement..." value={0} />
                  {engagements
                    .filter((e) => e.status === 'active')
                    .map((e) => (
                      <Picker.Item key={e.id} label={e.title} value={e.id} />
                    ))}
                </Picker>
              </View>
            )}
          />

          {/* Title */}
          <Text style={{ color: Colors.text.secondary, marginBottom: Spacing.xs, fontWeight: '600' }}>Title *</Text>
          <Controller
            control={control}
            name="title"
            rules={{ required: true, minLength: 10 }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={{ backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, borderRadius: Radius.md, padding: Spacing.md, color: Colors.text.primary, marginBottom: Spacing.md }}
                placeholder="e.g. SQL Injection in login form"
                placeholderTextColor={Colors.text.muted}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />

          {/* Severity */}
          <Text style={{ color: Colors.text.secondary, marginBottom: Spacing.xs, fontWeight: '600' }}>Severity *</Text>
          <Controller
            control={control}
            name="severity"
            render={({ field: { onChange, value } }) => (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.md }}>
                {['critical', 'high', 'medium', 'low', 'informational'].map((sev) => (
                  <TouchableOpacity
                    key={sev}
                    onPress={() => onChange(sev)}
                    style={{
                      backgroundColor: value === sev ? (Colors.severity as any)[sev] : Colors.bg.secondary,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: Radius.full,
                      borderWidth: 1,
                      borderColor: (Colors.severity as any)[sev],
                    }}
                  >
                    <Text style={{ color: value === sev ? '#fff' : (Colors.severity as any)[sev], fontWeight: '600', fontSize: FontSize.sm }}>
                      {sev.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />

          {/* CVSS & CWE */}
          <View style={{ flexDirection: 'row', gap: 16, marginBottom: Spacing.md }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: Colors.text.secondary, marginBottom: Spacing.xs, fontWeight: '600' }}>CVSS</Text>
              <Controller
                control={control}
                name="cvss"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={{ backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, borderRadius: Radius.md, padding: Spacing.md, color: Colors.text.primary }}
                    placeholder="0.0 - 10.0"
                    placeholderTextColor={Colors.text.muted}
                    keyboardType="numeric"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: Colors.text.secondary, marginBottom: Spacing.xs, fontWeight: '600' }}>CWE</Text>
              <Controller
                control={control}
                name="cwe"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={{ backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, borderRadius: Radius.md, padding: Spacing.md, color: Colors.text.primary }}
                    placeholder="CWE-79"
                    placeholderTextColor={Colors.text.muted}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
            </View>
          </View>

          {/* Asset Path */}
          <Text style={{ color: Colors.text.secondary, marginBottom: Spacing.xs, fontWeight: '600' }}>Asset Path</Text>
          <Controller
            control={control}
            name="assetPath"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={{ backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, borderRadius: Radius.md, padding: Spacing.md, color: Colors.text.primary, marginBottom: Spacing.md }}
                placeholder="/login.php"
                placeholderTextColor={Colors.text.muted}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />

          {/* PoC */}
          <Text style={{ color: Colors.text.secondary, marginBottom: Spacing.xs, fontWeight: '600' }}>Proof of Concept *</Text>
          <Controller
            control={control}
            name="poc"
            rules={{ required: true, minLength: 30 }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={{ backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, borderRadius: Radius.md, padding: Spacing.md, color: Colors.text.primary, marginBottom: Spacing.md, minHeight: 100, textAlignVertical: 'top' }}
                multiline
                placeholder="Describe the vulnerability and steps to reproduce..."
                placeholderTextColor={Colors.text.muted}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />

          {/* Remediation */}
          <Text style={{ color: Colors.text.secondary, marginBottom: Spacing.xs, fontWeight: '600' }}>Remediation *</Text>
          <Controller
            control={control}
            name="remediation"
            rules={{ required: true, minLength: 20 }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={{ backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, borderRadius: Radius.md, padding: Spacing.md, color: Colors.text.primary, marginBottom: Spacing.md, minHeight: 100, textAlignVertical: 'top' }}
                multiline
                placeholder="Suggest how to fix the issue..."
                placeholderTextColor={Colors.text.muted}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />

          {/* Evidence URL */}
          <Text style={{ color: Colors.text.secondary, marginBottom: Spacing.xs, fontWeight: '600' }}>Evidence URL</Text>
          <Controller
            control={control}
            name="evidenceUrl"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={{ backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, borderRadius: Radius.md, padding: Spacing.md, color: Colors.text.primary, marginBottom: Spacing.lg }}
                placeholder="https://..."
                placeholderTextColor={Colors.text.muted}
                keyboardType="url"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />

          <TouchableOpacity
            style={{
              backgroundColor: Colors.brand.primary,
              borderRadius: Radius.md,
              paddingVertical: 14,
              alignItems: 'center',
              opacity: loading ? 0.7 : 1,
            }}
            onPress={handleSubmit(onSubmit)}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: FontSize.base }}>Submit Finding</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
