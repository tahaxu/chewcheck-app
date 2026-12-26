import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../context/AppContext';
import { COLORS, RADII } from '../theme/theme';

interface HowScoringModalProps {
  visible: boolean;
  onClose: () => void;
}

export const HowScoringModal: React.FC<HowScoringModalProps> = ({
  visible,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const { t } = useI18n();

  const maxSheetHeight = Math.round(windowHeight * 0.84);

  const scoreFactors = [
    {
      icon: 'add-circle' as const,
      color: COLORS.safe,
      bg: COLORS.safeSoft,
      title: t('scoringFactor1Title'),
      desc: t('scoringFactor1Desc'),
    },
    {
      icon: 'alert-circle' as const,
      color: COLORS.caution,
      bg: COLORS.cautionSoft,
      title: t('scoringFactor2Title'),
      desc: t('scoringFactor2Desc'),
    },
    {
      icon: 'warning' as const,
      color: COLORS.avoid,
      bg: COLORS.avoidSoft,
      title: t('scoringFactor3Title'),
      desc: t('scoringFactor3Desc'),
    },
    {
      icon: 'paw' as const,
      color: COLORS.primary,
      bg: COLORS.primarySoft,
      title: t('scoringFactor4Title'),
      desc: t('scoringFactor4Desc'),
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              maxHeight: maxSheetHeight,
              paddingBottom: Math.max(insets.bottom, 16) + 12,
            },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={2}>
              {t('howScoringWorks')}
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel={t('close')}
            >
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator
            bounces
          >
            <Text style={styles.intro}>
              {t('scoringIntroBefore')}
              <Text style={styles.bold}>68 / 100</Text>
              {t('scoringIntroAfter')}
            </Text>

            <View style={styles.factors}>
              {scoreFactors.map((item) => (
                <View key={item.title} style={styles.factorCard}>
                  <View
                    style={[styles.iconCircle, { backgroundColor: item.bg }]}
                  >
                    <Ionicons name={item.icon} size={20} color={item.color} />
                  </View>
                  <View style={styles.factorBody}>
                    <Text style={styles.factorTitle}>{item.title}</Text>
                    <Text style={styles.factorDesc}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.legendCard}>
              <Text style={styles.legendTitle}>{t('scoringRangesTitle')}</Text>
              <View style={styles.legendRow}>
                <View style={[styles.dot, { backgroundColor: COLORS.safe }]} />
                <Text style={styles.legendText}>
                  <Text style={styles.bold}>{t('scoringRangeSafeBold')}</Text>{' '}
                  {t('scoringRangeSafeDesc')}
                </Text>
              </View>
              <View style={styles.legendRow}>
                <View
                  style={[styles.dot, { backgroundColor: COLORS.caution }]}
                />
                <Text style={styles.legendText}>
                  <Text style={styles.bold}>{t('scoringRangeCautionBold')}</Text>{' '}
                  {t('scoringRangeCautionDesc')}
                </Text>
              </View>
              <View style={styles.legendRow}>
                <View style={[styles.dot, { backgroundColor: COLORS.avoid }]} />
                <Text style={styles.legendText}>
                  <Text style={styles.bold}>{t('scoringRangeAvoidBold')}</Text>{' '}
                  {t('scoringRangeAvoidDesc')}
                </Text>
              </View>
            </View>

            <Text style={styles.disclaimer}>{t('scoringDisclaimer')}</Text>
          </ScrollView>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.doneBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Text style={styles.doneText}>{t('gotIt')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    paddingHorizontal: 20,
    paddingTop: 10,
    width: '100%',
    overflow: 'hidden',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.borderStrong,
    marginBottom: 14,
    flexShrink: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
    flexShrink: 0,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  scroll: {
    flexShrink: 1,
  },
  scrollContent: {
    paddingBottom: 12,
  },
  intro: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.text,
  },
  factors: {
    gap: 10,
    marginBottom: 16,
  },
  factorCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 13,
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  factorBody: {
    flex: 1,
  },
  factorTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 3,
  },
  factorDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  legendCard: {
    backgroundColor: COLORS.bg,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 8,
    marginBottom: 12,
  },
  legendTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  disclaimer: {
    fontSize: 11.5,
    lineHeight: 16,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 4,
  },
  doneBtn: {
    marginTop: 10,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 15,
    alignItems: 'center',
    flexShrink: 0,
  },
  doneText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
});
