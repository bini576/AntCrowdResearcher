import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Engagement } from '../services/api';
import EngagementCard from './EngagementCard';
import { Colors, Spacing, Radius, FontSize } from '../constants/theme';

interface Props {
  service: 'pentest' | 'bugBounty' | 'aiRedTeam' | 'challenge';
  activeCount: number;
  engagements: Engagement[];
}

const serviceConfig = {
  pentest: { icon: 'shield-search', color: Colors.service.pentest, label: 'Penetration Testing' },
  bugBounty: { icon: 'bug', color: Colors.service.bugBounty, label: 'Bug Bounty' },
  aiRedTeam: { icon: 'robot', color: Colors.service.aiRedTeam, label: 'AI Red Team' },
  challenge: { icon: 'flag-checkered', color: Colors.service.challenge, label: 'Challenge' },
};

export default function ServiceCard({ service, activeCount, engagements }: Props) {
  const [expanded, setExpanded] = useState(false);
  const config = serviceConfig[service];

  return (
    <View
      style={{
        backgroundColor: Colors.bg.card,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.bg.border,
        padding: Spacing.md,
        marginBottom: Spacing.md,
      }}
    >
      <TouchableOpacity
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <MaterialCommunityIcons name={config.icon as any} size={24} color={config.color} />
          <Text style={{ color: config.color, fontSize: FontSize.lg, fontWeight: '700', marginLeft: Spacing.sm }}>
            {config.label}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View
            style={{
              backgroundColor: activeCount > 0 ? Colors.status.active + '20' : Colors.text.muted + '20',
              borderRadius: Radius.full,
              paddingHorizontal: Spacing.sm,
              paddingVertical: 2,
              marginRight: Spacing.sm,
            }}
          >
            <Text style={{ color: activeCount > 0 ? Colors.status.active : Colors.text.muted, fontSize: FontSize.xs }}>
              {activeCount > 0 ? `${activeCount} active` : 'No active'}
            </Text>
          </View>
          <MaterialCommunityIcons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={Colors.text.secondary}
          />
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={{ marginTop: Spacing.md }}>
          {engagements.length === 0 ? (
            <Text style={{ color: Colors.text.muted, fontStyle: 'italic' }}>No programs in this category.</Text>
          ) : (
            engagements.map((eng) => <EngagementCard key={eng.id} engagement={eng} />)
          )}
        </View>
      )}
    </View>
  );
}
