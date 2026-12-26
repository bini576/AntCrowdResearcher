/**
 * app/(tabs)/profile.tsx  —  Researcher Profile (Refreshed)
 * Pulls real stats from hooks instead of hardcoded zeros.
 */
import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, RefreshControl, Alert, Image, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { useAuth }       from '../../context/AuthContext';
import { useEngagements }from '../../hooks/useEngagements';
import { useFindings }   from '../../hooks/useFindings';
import { useEarnings }   from '../../hooks/useEarnings';
import { profileApi, ResearcherProfile } from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorBanner   from '../../components/ErrorBanner';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

const PROFILE_FIELDS: Array<{ key: keyof ResearcherProfile; label: string; multi?: boolean }> = [
  { key: 'phone',           label: 'Phone' },
  { key: 'bio',             label: 'Bio',             multi: true },
  { key: 'skills',          label: 'Skills',          multi: true },
  { key: 'specialization',  label: 'Specialization' },
  { key: 'experienceLevel', label: 'Experience Level' },
];

const SOCIAL_LINKS = ['github', 'linkedin', 'x', 'website'] as const;

export default function ProfileScreen() {
  const { signOut }    = useAuth();
  const { engagements }= useEngagements();
  const { findings }   = useFindings();
  const { summary }    = useEarnings();

  const [profile, setProfile] = useState<ResearcherProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState<Partial<ResearcherProfile>>({});

  const activeCount = engagements.filter(e => e.status === 'active').length;
  const totalEarned = summary?.totalEarned ?? 0;

  const fetchProfile = async () => {
    try { setError(null); const r = await profileApi.get(); setProfile(r.data); setForm(r.data); }
    catch (e: any) { setError(e.message || 'Failed to load profile'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleUpdate = async () => {
    try { await profileApi.update(form); setEditing(false); fetchProfile(); }
    catch (e: any) { Alert.alert('Error', e.message); }
  };

  const pickImage = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.5, base64: true });
    if (!r.canceled && r.assets[0].base64) {
      try { await profileApi.uploadPhoto(`data:image/jpeg;base64,${r.assets[0].base64}`); fetchProfile(); }
      catch (e: any) { Alert.alert('Upload failed', e.message); }
    }
  };

  if (loading) return <LoadingScreen message="Loading profile…" />;

  const initials = profile?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchProfile} tintColor={Colors.brand.primary} />}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        {/* Gradient header */}
        <LinearGradient colors={['#0a1628', '#0D1525', Colors.bg.primary]} style={styles.header}>
          <SafeAreaView edges={['top']}>
            <View style={styles.headerInner}>
              <Text style={styles.pageTitle}>Profile</Text>
              <View style={[styles.editBtn, { backgroundColor: Colors.bg.card, borderColor: Colors.bg.border }]}>
                <MaterialCommunityIcons name="eye-outline" size={16} color={Colors.text.muted} />
                <Text style={[styles.editBtnText, { color: Colors.text.muted }]}>View Only</Text>
              </View>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.body}>
          {error && <ErrorBanner message={error} onRetry={fetchProfile} />}

          {/* Avatar card */}
          <View style={[styles.avatarCard, Shadow.md]}>
            <View style={styles.avatarWrap}>
              {profile?.photoUrl ? (
                <Image source={{ uri: profile.photoUrl }} style={styles.avatar} />
              ) : (
                <LinearGradient colors={['#00D4AA', '#00B8F5']} style={styles.avatar}>
                  <Text style={styles.initials}>{initials}</Text>
                </LinearGradient>
              )}
            </View>
            <Text style={styles.fullName}>{profile?.fullName ?? '—'}</Text>
            <Text style={styles.handle}>@{profile?.handle ?? '—'}</Text>
            <Text style={styles.email}>{profile?.email ?? '—'}</Text>
            <View style={styles.tagRow}>
              {[profile?.experienceLevel, profile?.specialization].filter(Boolean).map(t => (
                <View key={t} style={styles.tag}>
                  <Text style={styles.tagText}>{t}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Live stats */}
          <View style={[styles.statsCard, Shadow.sm]}>
            {[
              { label: 'Active Tasks', value: activeCount,            color: Colors.status.active },
              { label: 'Findings',     value: findings.length,        color: Colors.brand.primary },
              { label: 'Total Earned', value: `$${totalEarned.toLocaleString()}`, color: Colors.status.paid },
            ].map((s, i, arr) => (
              <React.Fragment key={s.label}>
                <View style={{ alignItems: 'center', flex: 1 }}>
                  <Text style={[styles.statVal, { color: s.color }]}>{s.value}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
                {i < arr.length - 1 && <View style={styles.statDivider} />}
              </React.Fragment>
            ))}
          </View>

          {/* Profile fields */}
          <Text style={styles.sectionLabel}>PROFILE DETAILS</Text>
          {PROFILE_FIELDS.map(({ key, label, multi }) => (
            <View key={key} style={styles.field}>
              <Text style={styles.fieldLabel}>{label}</Text>
              <TextInput
                style={[styles.fieldInput, editing && styles.fieldInputActive, multi && { minHeight: 80 }]}
                editable={editing}
                value={form[key]?.toString() || ''}
                onChangeText={text => setForm(prev => ({ ...prev, [key]: text }))}
                multiline={multi}
                textAlignVertical={multi ? 'top' : 'center'}
                placeholderTextColor={Colors.text.muted}
                placeholder={`Enter ${label.toLowerCase()}`}
              />
            </View>
          ))}

          {/* Social links */}
          <Text style={styles.sectionLabel}>SOCIAL LINKS</Text>
          {SOCIAL_LINKS.map(link => (
            <View key={link} style={styles.socialRow}>
              <MaterialCommunityIcons
                name={link === 'x' ? 'twitter' : link === 'website' ? 'web' : link as any}
                size={18} color={Colors.text.muted} style={{ width: 24 }}
              />
              <TextInput
                style={[styles.fieldInput, { flex: 1 }, editing && styles.fieldInputActive]}
                editable={editing}
                value={form.socialLinks?.[link] || ''}
                onChangeText={t => setForm(prev => ({ ...prev, socialLinks: { ...prev.socialLinks, [link]: t } }))}
                placeholder={`${link} URL`}
                placeholderTextColor={Colors.text.muted}
                keyboardType="url"
              />
            </View>
          ))}

          {editing && (
            <TouchableOpacity style={[styles.saveBtn, Shadow.teal]} onPress={handleUpdate}>
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </TouchableOpacity>
          )}

          {/* Account actions */}
          <Text style={styles.sectionLabel}>ACCOUNT</Text>
          <TouchableOpacity style={styles.actionRow} onPress={() => Alert.alert('Security', 'Manage security settings on the web portal.')}>
            <MaterialCommunityIcons name="lock-outline" size={20} color={Colors.text.secondary} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.actionTitle}>Security Settings</Text>
              <Text style={styles.actionSub}>Manage on web portal</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={18} color={Colors.text.muted} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.signOutBtn, Shadow.sm]} onPress={() => Alert.alert('Sign Out', 'Are you sure you want to sign out?', [{ text: 'Cancel' }, { text: 'Sign Out', style: 'destructive', onPress: signOut }])}>
            <MaterialCommunityIcons name="logout" size={18} color={Colors.severity.critical} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header:      { paddingBottom: 16 },
  headerInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm },
  pageTitle:   { color: Colors.text.primary, fontSize: FontSize.xxl, fontWeight: '800' },
  editBtn:     { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.brand.muted, borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: Colors.brand.border },
  editBtnText: { color: Colors.brand.primary, fontWeight: '700', fontSize: FontSize.sm },

  body:       { paddingHorizontal: Spacing.md },
  avatarCard: { backgroundColor: Colors.bg.card, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.lg, alignItems: 'center', marginBottom: Spacing.md },
  avatarWrap: { position: 'relative', marginBottom: Spacing.md },
  avatar:     { width: 88, height: 88, borderRadius: 44, justifyContent: 'center', alignItems: 'center' },
  initials:   { color: '#fff', fontSize: FontSize.xxl, fontWeight: '800' },
  cameraBtn:  { position: 'absolute', bottom: 0, right: 0, backgroundColor: Colors.bg.border, borderRadius: 12, width: 24, height: 24, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: Colors.bg.primary },
  fullName:   { color: Colors.text.primary, fontSize: FontSize.xl, fontWeight: '800' },
  handle:     { color: Colors.brand.primary, fontSize: FontSize.base, marginTop: 2 },
  email:      { color: Colors.text.muted, fontSize: FontSize.sm, marginTop: 2, marginBottom: Spacing.sm },
  tagRow:     { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  tag:        { backgroundColor: Colors.brand.muted, borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: Colors.brand.border },
  tagText:    { color: Colors.brand.primary, fontSize: FontSize.xs, fontWeight: '700' },

  statsCard:   { flexDirection: 'row', backgroundColor: Colors.bg.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.md, marginBottom: Spacing.lg },
  statVal:     { fontSize: FontSize.xl, fontWeight: '800' },
  statLabel:   { color: Colors.text.muted, fontSize: FontSize.xs, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.bg.border, marginHorizontal: 4 },

  sectionLabel: { color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1.5, marginBottom: Spacing.sm, marginTop: Spacing.lg },
  field:        { marginBottom: Spacing.sm },
  fieldLabel:   { color: Colors.text.secondary, fontSize: FontSize.sm, fontWeight: '600', marginBottom: 4 },
  fieldInput:   { backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, borderRadius: Radius.md, padding: Spacing.sm, color: Colors.text.muted, fontSize: FontSize.base },
  fieldInputActive: { borderColor: Colors.brand.primary, color: Colors.text.primary },
  socialRow:    { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: Spacing.sm },

  saveBtn:     { backgroundColor: Colors.brand.primary, borderRadius: Radius.lg, paddingVertical: 14, alignItems: 'center', marginTop: Spacing.md },
  saveBtnText: { color: Colors.text.inverse, fontWeight: '800', fontSize: FontSize.base },

  actionRow:   { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.bg.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.md, marginBottom: Spacing.sm },
  actionTitle: { color: Colors.text.primary, fontWeight: '600' },
  actionSub:   { color: Colors.text.muted, fontSize: FontSize.xs },
  signOutBtn:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.severity.critical + '15', borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.severity.critical + '40', paddingVertical: 14, marginTop: Spacing.sm },
  signOutText: { color: Colors.severity.critical, fontWeight: '800', fontSize: FontSize.base },
});
