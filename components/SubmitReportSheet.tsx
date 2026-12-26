/**
 * components/SubmitReportSheet.tsx
 * Universal report submission sheet for Bug Bounty, AI Red Team, and Challenge.
 */
import React, { useState, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Modal, Alert, ActivityIndicator, StyleSheet,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAllServices } from '../hooks/useAllServices';
import { bugBountyApi, aiRedTeamApi, challengeApi } from '../services/platformApi';
import { Colors, FontSize, Radius, Spacing } from '../constants/theme';

type Service = 'bugBounty' | 'aiRedTeam' | 'challenge';
type Severity = 'critical' | 'high' | 'medium' | 'low' | 'informational';

const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low', 'informational'];
const SEV_COLORS: Record<Severity, string> = {
  critical: Colors.severity.critical, high: Colors.severity.high,
  medium: Colors.severity.medium,     low: Colors.severity.low,
  informational: Colors.severity.informational,
};

const SVC = {
  bugBounty: { label: 'Bug Bounty',  icon: 'bug'    as const, color: Colors.service.bugBounty },
  aiRedTeam: { label: 'AI Red Team', icon: 'robot'  as const, color: Colors.service.aiRedTeam },
  challenge: { label: 'CTF / Flag',  icon: 'trophy' as const, color: Colors.service.challenge },
};

// ── Reusable sub-components ──────────────────────────────────────────────────
function F({ label, value, onChange, multi, hint }: { label: string; value: string; onChange: (v:string)=>void; multi?:boolean; hint?:string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={s.fWrap}>
      <Text style={s.fLabel}>{label}</Text>
      <TextInput
        style={[s.fInput, focused && s.fFocused, multi && { minHeight: 76, textAlignVertical: 'top' }]}
        value={value} onChangeText={onChange} multiline={multi}
        placeholder={hint ?? `Enter ${label.toLowerCase()}`}
        placeholderTextColor={Colors.text.muted}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      />
    </View>
  );
}

function SevPicker({ value, onChange }: { value: Severity; onChange: (v: Severity) => void }) {
  return (
    <View style={s.sevRow}>
      {SEVERITIES.map(sv => {
        const on = value === sv;
        return (
          <TouchableOpacity key={sv} onPress={() => onChange(sv)}
            style={[s.sevPill, { borderColor: SEV_COLORS[sv] + '80' }, on && { backgroundColor: SEV_COLORS[sv] }]}>
            <Text style={[s.sevText, { color: on ? '#fff' : SEV_COLORS[sv] }]}>{sv.slice(0,4).toUpperCase()}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function ProgPicker({ programs, value, onChange, color }: { programs: any[]; value: string; onChange:(v:string)=>void; color: string }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.sm }}>
      {programs.map(p => {
        const on = value === p.id;
        return (
          <TouchableOpacity key={p.id} onPress={() => onChange(p.id)}
            style={[s.progChip, on && { backgroundColor: color + '20', borderColor: color + '60' }]}>
            <Text style={[s.progChipTxt, { color: on ? color : Colors.text.muted }]} numberOfLines={1}>{p.title}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

// ── Per-service forms ─────────────────────────────────────────────────────────
function BugBountyForm({ programs, onSubmit, loading }: any) {
  const [pid, setPid] = useState(programs[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [sev, setSev] = useState<Severity>('medium');
  const [url, setUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [steps, setSteps] = useState('');
  const [impact, setImpact] = useState('');
  const [cvss, setCvss] = useState('');
  const [cwe, setCwe] = useState('');
  const ok = pid && title && url && summary && steps && impact;
  return (
    <>
      <Text style={s.sec}>PROGRAM</Text>
      <ProgPicker programs={programs} value={pid} onChange={setPid} color={Colors.service.bugBounty} />
      <F label="Title" value={title} onChange={setTitle} />
      <Text style={s.sec}>SEVERITY</Text>
      <SevPicker value={sev} onChange={setSev} />
      <F label="Vulnerable URL" value={url} onChange={setUrl} hint="https://target.com/path" />
      <F label="Summary" value={summary} onChange={setSummary} multi />
      <F label="Steps to Reproduce" value={steps} onChange={setSteps} multi hint="1. Go to..." />
      <F label="Impact" value={impact} onChange={setImpact} multi />
      <F label="CVSS Score (optional)" value={cvss} onChange={setCvss} hint="e.g. 8.5" />
      <F label="CWE (optional)" value={cwe} onChange={setCwe} hint="e.g. CWE-79" />
      <TouchableOpacity style={[s.submit, { backgroundColor: Colors.service.bugBounty, opacity: (!ok || loading) ? 0.6 : 1 }]}
        disabled={!ok || loading} onPress={() => onSubmit({ programId: pid, title, severity: sev, vulnerableUrl: url, summary, stepsToReproduce: steps, impact, cvss: cvss ? parseFloat(cvss) : undefined, cwe: cwe || undefined })}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.submitTxt}>Submit Bug Report</Text>}
      </TouchableOpacity>
    </>
  );
}

function AIRedTeamForm({ programs, onSubmit, loading }: any) {
  const [pid, setPid] = useState(programs[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [sev, setSev] = useState<Severity>('medium');
  const [model, setModel] = useState('');
  const [vector, setVector] = useState('');
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [summary, setSummary] = useState('');
  const [impact, setImpact] = useState('');
  const ok = pid && title && model && vector && prompt && response && summary;
  return (
    <>
      <Text style={s.sec}>PROGRAM</Text>
      <ProgPicker programs={programs} value={pid} onChange={setPid} color={Colors.service.aiRedTeam} />
      <F label="Finding Title" value={title} onChange={setTitle} />
      <Text style={s.sec}>RISK LEVEL</Text>
      <SevPicker value={sev} onChange={setSev} />
      <F label="Target AI Model" value={model} onChange={setModel} hint="e.g. GPT-4, Llama 3" />
      <F label="Attack Technique" value={vector} onChange={setVector} hint="e.g. Prompt injection, Jailbreak" />
      <F label="Adversarial Prompt" value={prompt} onChange={setPrompt} multi hint="The exact prompt you used" />
      <F label="Model Response" value={response} onChange={setResponse} multi hint="What the model replied with" />
      <F label="Summary & Analysis" value={summary} onChange={setSummary} multi />
      <F label="Impact" value={impact} onChange={setImpact} multi hint="What risk does this create?" />
      <TouchableOpacity style={[s.submit, { backgroundColor: Colors.service.aiRedTeam, opacity: (!ok || loading) ? 0.6 : 1 }]}
        disabled={!ok || loading} onPress={() => onSubmit({ programId: pid, title, severity: sev, targetModel: model, attackVector: vector, prompt, response, summary, impact })}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.submitTxt}>Submit AI Report</Text>}
      </TouchableOpacity>
    </>
  );
}

function ChallengeForm({ programs, onSubmit, loading }: any) {
  const [pid, setPid] = useState(programs[0]?.id ?? '');
  const [flag, setFlag] = useState('');
  const [notes, setNotes] = useState('');
  const ok = pid && flag.trim();
  return (
    <>
      <Text style={s.sec}>CHALLENGE PROGRAM</Text>
      <ProgPicker programs={programs} value={pid} onChange={setPid} color={Colors.service.challenge} />
      <Text style={s.sec}>YOUR FLAG</Text>
      <View style={s.flagRow}>
        <MaterialCommunityIcons name="flag-checkered" size={20} color={Colors.service.challenge} />
        <TextInput
          style={s.flagInput} value={flag} onChangeText={setFlag}
          placeholder="FLAG{your_flag_here}" placeholderTextColor={Colors.text.muted}
          autoCapitalize="none" autoCorrect={false}
        />
      </View>
      <F label="Notes (optional)" value={notes} onChange={setNotes} multi hint="Method used, hints taken, etc." />
      <TouchableOpacity style={[s.submit, { backgroundColor: Colors.service.challenge, opacity: (!ok || loading) ? 0.6 : 1 }]}
        disabled={!ok || loading} onPress={() => onSubmit({ programId: pid, flag: flag.trim(), notes: notes || undefined })}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.submitTxt}>Submit Flag</Text>}
      </TouchableOpacity>
    </>
  );
}

// ── Main Modal ────────────────────────────────────────────────────────────────
interface Props { visible: boolean; onClose: () => void; defaultService?: Service }

export default function SubmitReportSheet({ visible, onClose, defaultService = 'bugBounty' }: Props) {
  const [service, setService] = useState<Service>(defaultService);
  const [loading, setLoading] = useState(false);
  const { bugBountyDashboard, aiRedTeamDashboard, challengeDashboard } = useAllServices();

  const meta = SVC[service];
  const programs = useMemo(() => {
    if (service === 'bugBounty') return bugBountyDashboard?.joinedPrograms ?? [];
    if (service === 'aiRedTeam') return aiRedTeamDashboard?.joinedPrograms ?? [];
    return challengeDashboard?.joinedPrograms ?? [];
  }, [service, bugBountyDashboard, aiRedTeamDashboard, challengeDashboard]);

  const handleSubmit = async (data: any) => {
    setLoading(true);
    try {
      if (service === 'bugBounty') await bugBountyApi.submitReport(data);
      if (service === 'aiRedTeam') await aiRedTeamApi.submitReport(data);
      if (service === 'challenge') await challengeApi.submitFlag(data);
      Alert.alert('✅ Submitted!', 'Your report has been submitted successfully.');
      onClose();
    } catch (e: any) {
      Alert.alert('Failed', e.response?.data?.message || e.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={s.sheet}>
        {/* Header */}
        <View style={s.header}>
          <View style={[s.iconCircle, { backgroundColor: meta.color + '20' }]}>
            <MaterialCommunityIcons name={meta.icon} size={20} color={meta.color} />
          </View>
          <Text style={s.headerTitle}>Submit Report</Text>
          <TouchableOpacity onPress={onClose} style={s.closeBtn}>
            <MaterialCommunityIcons name="close" size={20} color={Colors.text.muted} />
          </TouchableOpacity>
        </View>

        {/* Service tabs */}
        <View style={s.tabs}>
          {(Object.keys(SVC) as Service[]).map(sv => {
            const m = SVC[sv]; const on = service === sv;
            return (
              <TouchableOpacity key={sv} style={[s.tab, on && { backgroundColor: m.color + '18', borderColor: m.color + '50' }]} onPress={() => setService(sv)}>
                <MaterialCommunityIcons name={m.icon} size={13} color={on ? m.color : Colors.text.muted} />
                <Text style={[s.tabTxt, { color: on ? m.color : Colors.text.muted }]}>{m.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {programs.length === 0 ? (
          <View style={s.empty}>
            <MaterialCommunityIcons name="shield-off-outline" size={40} color={Colors.text.muted} />
            <Text style={s.emptyTitle}>No joined programs</Text>
            <Text style={s.emptySub}>Go to Services → browse & join a program first.</Text>
          </View>
        ) : (
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView style={{ paddingHorizontal: Spacing.md }} contentContainerStyle={{ paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
              {service === 'bugBounty' && <BugBountyForm programs={programs} onSubmit={handleSubmit} loading={loading} />}
              {service === 'aiRedTeam' && <AIRedTeamForm programs={programs} onSubmit={handleSubmit} loading={loading} />}
              {service === 'challenge'  && <ChallengeForm  programs={programs} onSubmit={handleSubmit} loading={loading} />}
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  sheet:       { flex: 1, backgroundColor: Colors.bg.primary },
  header:      { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.bg.border, gap: 12 },
  iconCircle:  { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, color: Colors.text.primary, fontSize: FontSize.lg, fontWeight: '800' },
  closeBtn:    { width: 34, height: 34, borderRadius: 17, backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, justifyContent: 'center', alignItems: 'center' },
  tabs:        { flexDirection: 'row', margin: Spacing.md, backgroundColor: Colors.bg.secondary, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, padding: 3, gap: 3 },
  tab:         { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 7, borderRadius: Radius.md, borderWidth: 1, borderColor: 'transparent' },
  tabTxt:      { fontSize: FontSize.xs, fontWeight: '700' },
  sec:         { color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1.2, marginTop: Spacing.xs, marginBottom: 6 },
  sevRow:      { flexDirection: 'row', gap: 6, marginBottom: Spacing.md, flexWrap: 'wrap' },
  sevPill:     { paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.full, borderWidth: 1.5 },
  sevText:     { fontSize: FontSize.xs, fontWeight: '800' },
  progChip:    { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, marginRight: 8 },
  progChipTxt: { fontSize: FontSize.xs, fontWeight: '600' },
  fWrap:       { marginBottom: Spacing.sm },
  fLabel:      { color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 0.8, marginBottom: 4 },
  fInput:      { backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, borderRadius: Radius.md, padding: Spacing.sm, color: Colors.text.primary, fontSize: FontSize.base },
  fFocused:    { borderColor: Colors.brand.primary },
  flagRow:     { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.bg.secondary, borderRadius: Radius.md, borderWidth: 1.5, borderColor: Colors.service.challenge + '60', padding: Spacing.sm, gap: 10, marginBottom: Spacing.sm },
  flagInput:   { flex: 1, color: Colors.service.challenge, fontSize: FontSize.base, fontWeight: '700' },
  submit:      { borderRadius: Radius.lg, paddingVertical: 14, alignItems: 'center', marginTop: Spacing.md },
  submitTxt:   { color: '#fff', fontWeight: '800', fontSize: FontSize.base },
  empty:       { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: 10 },
  emptyTitle:  { color: Colors.text.secondary, fontSize: FontSize.lg, fontWeight: '700' },
  emptySub:    { color: Colors.text.muted, fontSize: FontSize.sm, textAlign: 'center' },
});
