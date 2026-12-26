import React, { useState } from 'react';
import {
  Alert,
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
import { LegalDocType, LegalModal } from '../components/LegalModal';
import { EmergencyVetModal } from '../components/EmergencyVetModal';
import { ShieldPawIcon } from '../components/ShieldPawIcon';
import { WeightUnit } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const {
    activePet,
    isPro,
    proPlan,
    isSimulatedPro,
    defaultWeightUnit,
    setDefaultWeightUnit,
    restoreProStatus,
    clearHistory,
    resetOnboarding,
  } = useApp();

  const [legalVisible, setLegalVisible] = useState(false);
  const [legalType, setLegalType] = useState<LegalDocType>('terms');
  const [emergencyVisible, setEmergencyVisible] = useState(false);

  const openLegal = (type: LegalDocType) => {
    setLegalType(type);
    setLegalVisible(true);
  };

  const handleRestore = async () => {
    const res = await restoreProStatus();
    Alert.alert(
      res.restored ? 'Purchases Restored' : 'Restore Purchases',
      res.message
    );
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Onboarding',
      'This clears local pet profiles, favorites, and history and returns to Welcome.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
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
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.roundBtn}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ChewCheck Pro Card */}
        <Pressable
          onPress={() => navigation.navigate('Paywall')}
          style={styles.proCard}
        >
          <View style={styles.proLogo}>
            <ShieldPawIcon size={24} color={COLORS.white} />
          </View>
          <View style={styles.proInfo}>
            <Text style={styles.proTitle}>
              {isPro
                ? `ChewCheck Pro (${proPlan === 'weekly' ? 'Weekly' : 'Yearly'})`
                : 'Upgrade to ChewCheck Pro'}
            </Text>
            <Text style={styles.proSub}>
              {isPro
                ? isSimulatedPro
                  ? 'Active in simulated test mode'
                  : 'Subscription active'
                : 'Multi-pet profiles, allergen alerts & more'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.white} />
        </Pressable>

        {/* Preferences */}
        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <Ionicons name="scale-outline" size={20} color={COLORS.text} />
            <Text style={styles.rowTitle}>Default Weight Unit</Text>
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
          <Pressable onPress={handleRestore} style={styles.row}>
            <Ionicons name="refresh-outline" size={20} color={COLORS.text} />
            <Text style={styles.rowTitle}>Restore Purchases</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </Pressable>
        </View>

        {/* Safety & Support */}
        <Text style={styles.sectionLabel}>SAFETY &amp; LEGAL</Text>
        <View style={styles.group}>
          <Pressable
            onPress={() => setEmergencyVisible(true)}
            style={styles.row}
          >
            <Ionicons name="warning-outline" size={20} color={COLORS.avoid} />
            <Text style={[styles.rowTitle, { color: COLORS.avoidText }]}>
              Emergency Vet Info
            </Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.avoid}
            />
          </Pressable>
          <Pressable onPress={() => openLegal('disclaimer')} style={styles.row}>
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={COLORS.text}
            />
            <Text style={styles.rowTitle}>Veterinary Disclaimer</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </Pressable>
          <Pressable onPress={() => openLegal('terms')} style={styles.row}>
            <Ionicons
              name="document-text-outline"
              size={20}
              color={COLORS.text}
            />
            <Text style={styles.rowTitle}>Terms of Service</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </Pressable>
          <Pressable onPress={() => openLegal('privacy')} style={styles.row}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={COLORS.text}
            />
            <Text style={styles.rowTitle}>Privacy Policy</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </Pressable>
        </View>

        {/* Data Controls */}
        <Text style={styles.sectionLabel}>DATA</Text>
        <View style={styles.group}>
          <Pressable
            onPress={() =>
              Alert.alert(
                'Clear History',
                'Delete all saved checks from this device?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Clear',
                    style: 'destructive',
                    onPress: clearHistory,
                  },
                ]
              )
            }
            style={styles.row}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.text} />
            <Text style={styles.rowTitle}>Clear Check History</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </Pressable>
          <Pressable onPress={handleReset} style={styles.row}>
            <Ionicons name="reload-outline" size={20} color={COLORS.avoid} />
            <Text style={[styles.rowTitle, { color: COLORS.avoid }]}>
              Reset Onboarding &amp; Local Data
            </Text>
          </Pressable>
        </View>

        <Text style={styles.version}>ChewCheck v1.0.0</Text>
      </ScrollView>

      <LegalModal
        visible={legalVisible}
        type={legalType}
        onClose={() => setLegalVisible(false)}
      />
      <EmergencyVetModal
        visible={emergencyVisible}
        pet={activePet}
        onClose={() => setEmergencyVisible(false)}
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
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  roundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.hero,
    padding: 16,
    marginBottom: 22,
    ...SHADOWS.card,
  },
  proLogo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  proInfo: {
    flex: 1,
  },
  proTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.white,
  },
  proSub: {
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.86)',
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 8,
    marginTop: 4,
  },
  group: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    marginBottom: 18,
    overflow: 'hidden',
    ...SHADOWS.soft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceMuted,
  },
  rowTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 9,
    padding: 2,
    gap: 2,
  },
  unitBtn: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 7,
  },
  unitBtnActive: {
    backgroundColor: COLORS.white,
  },
  unitText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  unitTextActive: {
    color: COLORS.text,
    fontWeight: '700',
  },
  version: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
});
