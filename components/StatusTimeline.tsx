/**
 * StatusTimeline.tsx
 * Visual vertical timeline of submission status stages.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, FontSize, Radius, Spacing } from '../constants/theme';

export interface TimelineStep {
  label:    string;
  date?:    string;
  done:     boolean;
  active?:  boolean;
  icon:     React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  color?:   string;
}

interface Props { steps: TimelineStep[] }

export default function StatusTimeline({ steps }: Props) {
  return (
    <View style={styles.container}>
      {steps.map((step, i) => {
        const color = step.done
          ? (step.color ?? Colors.brand.primary)
          : step.active
          ? Colors.status.pending
          : Colors.text.muted;
        const isLast = i === steps.length - 1;
        return (
          <View key={i} style={styles.row}>
            {/* Left: icon + connector line */}
            <View style={styles.leftCol}>
              <View style={[styles.iconCircle, { borderColor: color, backgroundColor: step.done ? color : Colors.bg.secondary }]}>
                <MaterialCommunityIcons
                  name={step.icon}
                  size={14}
                  color={step.done ? '#fff' : color}
                />
              </View>
              {!isLast && <View style={[styles.line, { backgroundColor: step.done ? Colors.brand.primary : Colors.bg.border }]} />}
            </View>
            {/* Right: text */}
            <View style={styles.content}>
              <Text style={[styles.stepLabel, { color: step.done || step.active ? Colors.text.primary : Colors.text.muted }]}>
                {step.label}
              </Text>
              {step.date ? (
                <Text style={styles.stepDate}>
                  {new Date(step.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </Text>
              ) : step.active ? (
                <Text style={[styles.stepDate, { color: Colors.status.pending }]}>In progress…</Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: Spacing.xs },
  row:       { flexDirection: 'row', marginBottom: 0 },
  leftCol:   { alignItems: 'center', width: 36 },
  iconCircle: {
    width:        28,
    height:       28,
    borderRadius: 14,
    borderWidth:  2,
    justifyContent: 'center',
    alignItems:   'center',
    zIndex:       1,
  },
  line: {
    width:  2,
    flex:   1,
    minHeight: 24,
    marginVertical: 2,
  },
  content: {
    flex:          1,
    paddingLeft:   Spacing.sm,
    paddingBottom: Spacing.md,
  },
  stepLabel: { fontSize: FontSize.base, fontWeight: '600' },
  stepDate:  { fontSize: FontSize.xs, color: Colors.text.muted, marginTop: 2 },
});
