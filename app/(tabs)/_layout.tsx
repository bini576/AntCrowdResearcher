/**
 * (tabs)/_layout.tsx  —  Tab Bar Navigator
 *
 * Refreshed tab bar with the new teal brand + glassy dark background.
 */

import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius } from '../../constants/theme';

interface TabIconProps {
  name: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  color: any;
  size: number;
  focused: boolean;
}

function TabIcon({ name, color, size, focused }: TabIconProps) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconActive]}>
      <MaterialCommunityIcons name={name} color={color} size={size - 2} />
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor:   Colors.brand.primary,
        tabBarInactiveTintColor: Colors.text.muted,
        tabBarLabelStyle: styles.label,
        tabBarItemStyle:  styles.item,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: (props) => <TabIcon {...props} name="view-dashboard-outline" />,
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          title: 'Services',
          tabBarIcon: (props) => <TabIcon {...props} name="shield-search" />,
        }}
      />
      <Tabs.Screen
        name="findings"
        options={{
          title: 'Findings',
          tabBarIcon: (props) => <TabIcon {...props} name="bug-outline" />,
        }}
      />
      <Tabs.Screen
        name="earnings"
        options={{
          title: 'Rewards',
          tabBarIcon: (props) => <TabIcon {...props} name="wallet-outline" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: (props) => <TabIcon {...props} name="account-circle-outline" />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor:  Colors.bg.secondary,
    borderTopColor:   Colors.bg.border,
    borderTopWidth:   1,
    height:           64,
    paddingBottom:    10,
    paddingTop:       6,
  },
  label: {
    fontSize:   10,
    fontWeight: '600',
    marginTop:  2,
  },
  item: {
    paddingTop: 4,
  },
  iconWrap: {
    width:        36,
    height:       28,
    borderRadius: Radius.full,
    justifyContent: 'center',
    alignItems:   'center',
  },
  iconActive: {
    backgroundColor: Colors.brand.muted,
  },
});
