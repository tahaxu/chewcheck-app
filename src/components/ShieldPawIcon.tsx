import React from 'react';
import Svg, { Path, Ellipse } from 'react-native-svg';

interface ShieldPawIconProps {
  size?: number;
  color?: string;
}

export const ShieldPawIcon: React.FC<ShieldPawIconProps> = ({
  size = 38,
  color = '#FFFFFF',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M32 7C27.2 7 20.6 9.9 14.5 12.1V31.2C14.5 42.4 22.1 50.8 32 56.5C41.9 50.8 49.5 42.4 49.5 31.2V12.1C43.4 9.9 36.8 7 32 7Z"
        stroke={color}
        strokeWidth={4.2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Ellipse
        cx="23.4"
        cy="28.5"
        rx="2.9"
        ry="3.8"
        transform="rotate(-24 23.4 28.5)"
        fill={color}
      />
      <Ellipse
        cx="28.9"
        cy="23.4"
        rx="2.9"
        ry="4.0"
        transform="rotate(-8 28.9 23.4)"
        fill={color}
      />
      <Ellipse
        cx="35.1"
        cy="23.4"
        rx="2.9"
        ry="4.0"
        transform="rotate(8 35.1 23.4)"
        fill={color}
      />
      <Ellipse
        cx="40.6"
        cy="28.5"
        rx="2.9"
        ry="3.8"
        transform="rotate(24 40.6 28.5)"
        fill={color}
      />
      <Path
        d="M32 30.8C27.5 30.8 24 34.4 24 38.2C24 40.9 26.2 42.5 28.6 42.2C30.1 42 31 41.1 32 41.1C33 41.1 33.9 42 35.4 42.2C37.8 42.5 40 40.9 40 38.2C40 34.4 36.5 30.8 32 30.8Z"
        fill={color}
      />
    </Svg>
  );
};
