import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../context/AppContext';
import { COLORS, SHADOWS } from '../theme/theme';

interface BottomTabBarCustomProps extends BottomTabBarProps {
  onPressScan: () => void;
}

const TAB_ICONS: Record<
  string,
  {
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
  }
> = {
  Home: { icon: 'home-outline', activeIcon: 'home' },
  Search: { icon: 'search-outline', activeIcon: 'search' },
  History: { icon: 'time-outline', activeIcon: 'time' },
  Pets: { icon: 'people-outline', activeIcon: 'people' },
};

export const BottomTabBar: React.FC<BottomTabBarCustomProps> = ({
  state,
  navigation,
  onPressScan,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'ios' ? 16 : 10);

  const labelFor = (name: string) => {
    if (name === 'Home') return t('tabHome');
    if (name === 'Search') return t('tabSearch');
    if (name === 'History') return t('tabHistory');
    if (name === 'Pets') return t('tabPets');
    return name;
  };

  const renderTab = (routeIndex: number) => {
    const route = state.routes[routeIndex];
    if (!route) return null;
    const focused = state.index === routeIndex;
    const icons = TAB_ICONS[route.name] ?? {
      icon: 'ellipse-outline',
      activeIcon: 'ellipse',
    };
    const label = labelFor(route.name);

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!focused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        style={styles.tabItem}
        accessibilityRole="button"
        accessibilityState={focused ? { selected: true } : {}}
        accessibilityLabel={label}
      >
        <Ionicons
          name={focused ? icons.activeIcon : icons.icon}
          size={22}
          color={focused ? COLORS.primary : COLORS.textMuted}
        />
        <Text
          style={[
            styles.tabLabel,
            focused ? styles.tabLabelActive : styles.tabLabelInactive,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      <View style={styles.row}>
        {renderTab(0)}
        {renderTab(1)}

        <View style={styles.fabSlot}>
          <Pressable
            onPress={onPressScan}
            style={({ pressed }) => [
              styles.fabOuter,
              pressed && { transform: [{ scale: 0.94 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Scan food or pet food label"
          >
            <View style={styles.fabInner}>
              <Ionicons name="scan-outline" size={26} color={COLORS.white} />
            </View>
          </Pressable>
        </View>

        {renderTab(2)}
        {renderTab(3)}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 48,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 11,
    letterSpacing: 0.1,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  tabLabelInactive: {
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  fabSlot: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabOuter: {
    marginTop: -28,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  fabInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.fab,
  },
});
