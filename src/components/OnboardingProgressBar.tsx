import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS, RADII } from '../theme/theme';

interface OnboardingProgressBarProps {
  step: 1 | 2 | 3;
}

export const OnboardingProgressBar: React.FC<OnboardingProgressBarProps> = ({
  step,
}) => {
  return (
    <View style={styles.row} accessibilityRole="progressbar">
      {[1, 2, 3].map((idx) => (
        <View
          key={idx}
          style={[
            styles.segment,
            idx <= step ? styles.segmentActive : styles.segmentInactive,
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: RADII.pill,
  },
  segmentActive: {
    backgroundColor: COLORS.primary,
  },
  segmentInactive: {
    backgroundColor: COLORS.disabledBg,
  },
});
