import React, { useEffect, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

export type AppAlertTone = 'info' | 'success' | 'warning' | 'danger' | 'pro';

export interface AppAlertButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
}

export interface AppAlertOptions {
  title: string;
  message?: string;
  tone?: AppAlertTone;
  buttons?: AppAlertButton[];
  dismissible?: boolean;
}

interface AppAlertModalProps {
  visible: boolean;
  options: AppAlertOptions | null;
  defaultOkLabel: string;
  onSelectButton: (btn?: AppAlertButton) => void;
}

const TONE_META: Record<
  AppAlertTone,
  {
    bg: string;
    border: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
  }
> = {
  info: {
    bg: COLORS.primarySoft,
    border: COLORS.primaryRing,
    icon: 'information-circle',
    color: COLORS.primary,
  },
  success: {
    bg: COLORS.safeSoft,
    border: COLORS.safeBorder,
    icon: 'checkmark-circle',
    color: COLORS.safe,
  },
  warning: {
    bg: COLORS.amberBg,
    border: COLORS.amberBorder,
    icon: 'warning',
    color: COLORS.amberIcon,
  },
  danger: {
    bg: COLORS.avoidSoft,
    border: COLORS.avoidBorder,
    icon: 'alert-circle',
    color: COLORS.avoid,
  },
  pro: {
    bg: COLORS.primaryPill,
    border: COLORS.primaryRing,
    icon: 'sparkles',
    color: COLORS.primaryDark,
  },
};

export const AppAlertModal: React.FC<AppAlertModalProps> = ({
  visible,
  options,
  defaultOkLabel,
  onSelectButton,
}) => {
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.94));

  useEffect(() => {
    if (visible && options) {
      opacity.setValue(0);
      scale.setValue(0.94);
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 7,
          tension: 120,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, options, opacity, scale]);

  if (!visible || !options) return null;

  const tone = options.tone ?? 'info';
  const meta = TONE_META[tone];
  const buttons: AppAlertButton[] =
    options.buttons && options.buttons.length > 0
      ? options.buttons
      : [{ text: defaultOkLabel, style: 'default' }];

  const isHorizontal =
    buttons.length === 2 &&
    buttons.every((b) => b.text.length <= 16);

  const dismissible = options.dismissible ?? buttons.length === 1;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => {
        if (dismissible) {
          const cancelBtn = buttons.find((b) => b.style === 'cancel');
          onSelectButton(cancelBtn);
        }
      }}
    >
      <Animated.View style={[styles.backdrop, { opacity }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (dismissible) {
              const cancelBtn = buttons.find((b) => b.style === 'cancel');
              onSelectButton(cancelBtn);
            }
          }}
        />
        <Animated.View
          style={[
            styles.card,
            {
              transform: [{ scale }],
            },
          ]}
        >
          <View
            style={[
              styles.iconBadge,
              { backgroundColor: meta.bg, borderColor: meta.border },
            ]}
          >
            <Ionicons name={meta.icon} size={28} color={meta.color} />
          </View>

          <Text style={styles.title}>{options.title}</Text>
          {options.message ? (
            <Text style={styles.message}>{options.message}</Text>
          ) : null}

          <View
            style={[
              styles.actionsWrap,
              isHorizontal ? styles.actionsRow : styles.actionsStack,
            ]}
          >
            {buttons.map((btn, idx) => {
              const isCancel = btn.style === 'cancel';
              const isDestructive = btn.style === 'destructive';
              return (
                <Pressable
                  key={`${btn.text}-${idx}`}
                  onPress={() => onSelectButton(btn)}
                  style={({ pressed }) => [
                    styles.btn,
                    isHorizontal && styles.btnFlex,
                    isCancel
                      ? styles.btnCancel
                      : isDestructive
                      ? styles.btnDestructive
                      : styles.btnPrimary,
                    pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] },
                  ]}
                  accessibilityRole="button"
                >
                  <Text
                    style={[
                      styles.btnText,
                      isCancel
                        ? styles.btnCancelText
                        : styles.btnLightText,
                    ]}
                    numberOfLines={2}
                  >
                    {btn.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  message: {
    marginTop: 8,
    fontSize: 14.5,
    lineHeight: 21,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  actionsWrap: {
    width: '100%',
    marginTop: 22,
    gap: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  actionsStack: {
    flexDirection: 'column',
  },
  btn: {
    borderRadius: RADII.button,
    paddingVertical: 14,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  btnFlex: {
    flex: 1,
  },
  btnPrimary: {
    backgroundColor: COLORS.primary,
  },
  btnDestructive: {
    backgroundColor: COLORS.avoid,
  },
  btnCancel: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnText: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  btnLightText: {
    color: COLORS.white,
  },
  btnCancelText: {
    color: COLORS.textSecondary,
  },
});
