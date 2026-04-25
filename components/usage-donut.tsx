import { StyleSheet, Text, View } from 'react-native';

import Svg, { Circle, G } from 'react-native-svg';

import { Colors, Fonts } from '@/constants/theme';

type Segment = {
  color: string;
  value: number;
};

export function UsageDonut({
  totalLabel,
  sublabel,
  segments,
}: {
  totalLabel: string;
  sublabel: string;
  segments: Segment[];
}) {
  const size = 188;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  let offset = 0;

  return (
    <View style={styles.wrap}>
      <Svg height={size} width={size} viewBox={`0 0 ${size} ${size}`}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            fill="none"
            r={radius}
            stroke={Colors.light.track}
            strokeWidth={strokeWidth}
          />
          {segments.map((segment) => {
            const length = (segment.value / total) * circumference;
            const circle = (
              <Circle
                key={`${segment.color}-${segment.value}`}
                cx={size / 2}
                cy={size / 2}
                fill="none"
                r={radius}
                stroke={segment.color}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
                strokeLinecap="round"
                strokeWidth={strokeWidth}
              />
            );

            offset += length;
            return circle;
          })}
        </G>
      </Svg>

      <View pointerEvents="none" style={styles.center}>
        <Text style={styles.total}>{totalLabel}</Text>
        <Text style={styles.sublabel}>{sublabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 188,
    height: 188,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  total: {
    color: Colors.light.text,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  sublabel: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'lowercase',
  },
});
