import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

const APP_LOGO = require('../../assets/images/app-logo.jpg');

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 84 }: BrandMarkProps) {
  const borderRadius = Math.round(size * 0.28);

  return (
    <View style={[styles.frame, { width: size, height: size, borderRadius }]}>
      <Image
        source={APP_LOGO}
        resizeMode="cover"
        style={[styles.image, { borderRadius: Math.max(0, borderRadius - 1) }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    overflow: 'hidden',
    backgroundColor: '#0B1120',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
