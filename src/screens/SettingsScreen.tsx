import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { HowScoringModal } from '../components/HowScoringModal';
import {
  PRIVACY_POLICY_URL,
  TERMS_OF_USE_URL,
  openExternalUrl,
} from '../constants/legal';
import { WeightUnit } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const {
    isPro,
    proPlan,
    isSimulatedPro,
    defaultWeightUnit,
    defaultScanMode,
    setDefaultWeightUnit,
    setDefaultScanMode,
    restoreProStatus,
    clearHistory,
    resetOnboarding,
  } = useApp();

  const [scoringVisible, setScoringVisible] = useState(false);
  const [scanModeModalVisible, setScanModeModalVisible] = useState(false);

  const handleRestore = async () => {
    const res = await restoreProStatus();
    Alert.alert(
      res.restored ? 'Purchases Restored' : 'Restore Purchases',
      res.message
    );
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear Scan History',
      'Remove all saved checks from this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear History',
          style: 'destructive',
          onPress: () => {
            clearHistory();
            Alert.alert('Cleared', 'Your scan history has been cleared.');
          },
        },
      ]
    );
  };

  const handleResetAll = () => {
    Alert.alert(
      'Reset All Local Data',
      'This removes all pet profiles, favorites, and history and replays onboarding.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset & Replay',
          style: 'destructive',
          onPress: async () => {
            await resetOnboarding();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Welcome' }],
            });
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Left-aligned Header */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backBtn,
            pressed && { opacity: 0.75 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Solid Teal Upgrade Card */}
        <Pressable
          onPress={() => navigation.navigate('Paywall')}
          style={({ pressed }) => [
            styles.proCard,
            pressed && { opacity: 0.92 },
          ]}
          accessibilityRole="button"
        >
          <View style={styles.proInfo}>
            <Text style={styles.proTitle}>
              {isPro
                ? `ChewCheck Pro Active (${
                    proPlan === 'weekly' ? 'Weekly' : 'Yearly'
                  })`
                : 'Upgrade to Pro'}
            </Text>
            <Text style={styles.proSub}>
              {isPro
                ? isSimulatedPro
                  ? 'Active in simulated test mode • Tap to manage'
                  : 'Subscription active • Tap to manage plans'
                : 'Unlock unlimited AI & multi-pet profiles'}
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </Pressable>

        {/* Group 1: Preferences & Safety */}
        <View style={styles.group}>
          <View style={styles.row}>
            <Text style={styles.rowTitle}>Weight Unit</Text>
            <View style={styles.unitToggle}>
              {(['lbs', 'kg'] as WeightUnit[]).map((u) => {
                const active = defaultWeightUnit === u;
                return (
                  <Pressable
                    key={u}
                    onPress={() => setDefaultWeightUnit(u)}
                    style={[styles.unitBtn, active && styles.unitBtnActive]}
                  >
                    <Text
                      style={[
                        styles.unitText,
                        active && styles.unitTextActive,
                      ]}
                    >
                      {u}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            onPress={() => setScanModeModalVisible(true)}
            style={styles.row}
          >
            <Text style={styles.rowTitle}>Default Scan Mode</Text>
            <View style={styles.dropdownVal}>
              <Text style={styles.dropdownValText}>
                {defaultScanMode === 'label' ? 'Ingredient Label' : 'Human Food'}
              </Text>
              <Ionicons
                name="chevron-down"
                size={15}
                color={COLORS.primaryDark}
              />
            </View>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('EmergencyInfo')}
            style={styles.row}
          >
            <Text style={styles.rowTitleDanger}>
              Emergency Info (Always Free)
            </Text>
            <Ionicons name="arrow-forward" size={17} color={COLORS.avoid} />
          </Pressable>

          <Pressable
            onPress={() => setScoringVisible(true)}
            style={[styles.row, styles.rowLast]}
          >
            <Text style={styles.rowTitle}>How Scoring Works</Text>
            <Ionicons name="arrow-forward" size={17} color={COLORS.text} />
          </Pressable>
        </View>

        {/* Group 2: Purchases & Data */}
        <View style={styles.group}>
          <Pressable onPress={handleRestore} style={styles.row}>
            <Text style={styles.rowTitle}>Restore Purchases</Text>
            <Ionicons
              name="chevron-forward"
              size={17}
              color={COLORS.textMuted}
            />
          </Pressable>

          <Pressable onPress={handleClearHistory} style={styles.row}>
            <Text style={styles.rowTitle}>Clear Scan History</Text>
          </Pressable>

          <Pressable
            onPress={handleResetAll}
            style={[styles.row, styles.rowLast]}
          >
            <Text style={styles.rowTitleDanger}>
              Reset All Local Data (Replay Onboarding)
            </Text>
          </Pressable>
        </View>

        {/* Group 3: Legal & Version */}
        <View style={styles.group}>
          <Pressable
            onPress={() =>
              openExternalUrl(
                PRIVACY_POLICY_URL,
                `Visit ${PRIVACY_POLICY_URL}`
              )
            }
            style={styles.row}
          >
            <Text style={styles.rowTitleMuted}>Privacy Policy</Text>
            <Ionicons
              name="open-outline"
              size={16}
              color={COLORS.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() =>
              openExternalUrl(TERMS_OF_USE_URL, `Visit ${TERMS_OF_USE_URL}`)
            }
            style={styles.row}
          >
            <Text style={styles.rowTitleMuted}>Terms of Use (EULA)</Text>
            <Ionicons
              name="open-outline"
              size={16}
              color={COLORS.textMuted}
            />
          </Pressable>

          <View style={[styles.row, styles.rowLast]}>
            <Text style={styles.versionLabel}>App Version</Text>
            <Text style={styles.versionValue}>ChewCheck v1.0.0</Text>
          </View>
        </View>
      </ScrollView>

      {/* Default Scan Mode Picker Sheet */}
      <Modal
        visible={scanModeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setScanModeModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setScanModeModalVisible(false)}
        >
          <Pressable style={styles.pickerSheet} onPress={() => undefined}>
            <Text style={styles.pickerTitle}>Default Scan Mode</Text>
            {(
              [
                {
                  key: 'human',
                  title: 'Human Food',
                  desc: 'Open directly to human food safety checks',
                },
                {
                  key: 'label',
                  title: 'Ingredient Label',
                  desc: 'Open directly to pet food label scanning',
                },
              ] as const
            ).map((opt) => {
              const active = defaultScanMode === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => {
                    setDefaultScanMode(opt.key);
                    setScanModeModalVisible(false);
                  }}
                  style={[styles.pickerRow, active && styles.pickerRowActive]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.pickerOptTitle,
                        active && { color: COLORS.primaryDark },
                      ]}
                    >
                      {opt.title}
                    </Text>
                    <Text style={styles.pickerOptDesc}>{opt.desc}</Text>
                  </View>
                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color={COLORS.primary}
                    />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      <HowScoringModal
        visible={scoringVisible}
        onClose={() => setScoringVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.4,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 16,
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    borderRadius: RADII.hero,
    paddingHorizontal: 20,
    paddingVertical: 19,
    gap: 12,
    ...SHADOWS.fab,
  },
  proInfo: {
    flex: 1,
  },
  proTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 3,
  },
  proSub: {
    fontSize: 13.5,
    color: 'rgba(255,255,255,0.88)',
  },
  group: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    overflow: 'hidden',
    ...SHADOWS.soft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceMuted,
    gap: 12,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowTitle: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  rowTitleDanger: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.avoid,
  },
  rowTitleMuted: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 10,
    padding: 3,
    gap: 2,
  },
  unitBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 7,
  },
  unitBtnActive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.soft,
  },
  unitText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  unitTextActive: {
    color: COLORS.text,
    fontWeight: '700',
  },
  dropdownVal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dropdownValText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  versionLabel: {
    fontSize: 14.5,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  versionValue: {
    fontSize: 14.5,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  pickerSheet: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.hero,
    padding: 20,
    gap: 10,
  },
  pickerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    padding: 14,
  },
  pickerRowActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  pickerOptTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  pickerOptDesc: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
