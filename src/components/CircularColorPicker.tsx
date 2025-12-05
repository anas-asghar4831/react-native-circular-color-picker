import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Stop, Circle, Pattern, Rect, ClipPath } from 'react-native-svg';

import { usePickerContext } from '../context/ColorPickerContext';
import { Thumb } from './Thumb/Thumb';
import { clamp, getStyle } from '../utils';

import type { PanelProps } from '../types';
import type { LayoutChangeEvent } from 'react-native';
import type { PanGestureHandlerEventPayload } from 'react-native-gesture-handler';

/**
 * CircularColorPicker - A circular color picker with SVG gradients and transparency support.
 * Allows adjusting saturation (horizontal) and brightness (vertical) within a circular area.
 */
export function CircularColorPicker({ gestures = [], style = {}, ...props }: PanelProps) {
  const { hueValue, saturationValue, brightnessValue, alphaValue, onGestureChange, onGestureEnd, ...ctx } = usePickerContext();

  const thumbShape = props.thumbShape ?? ctx.thumbShape,
    thumbSize = props.thumbSize ?? ctx.thumbSize,
    thumbColor = props.thumbColor ?? ctx.thumbColor,
    boundedThumb = props.boundedThumb ?? ctx.boundedThumb,
    renderThumb = props.renderThumb ?? ctx.renderThumb,
    thumbStyle = props.thumbStyle ?? ctx.thumbStyle ?? {},
    thumbScaleAnimationValue = props.thumbScaleUpValue ?? ctx.thumbScaleAnimationValue,
    thumbScaleAnimationDuration = props.thumbScaleUpDuration ?? ctx.thumbScaleAnimationDuration,
    thumbInnerStyle = props.thumbInnerStyle ?? ctx.thumbInnerStyle ?? {};

  const borderRadius = getStyle(style, 'borderRadius') ?? 5;
  const getHeight = getStyle(style, 'height') ?? 200;

  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const handleScale = useSharedValue(1);
  const isGestureActive = useSharedValue(false);

  const handleStyle = useAnimatedStyle(() => {
    const center = width.value / 2;
    const radius = center - (boundedThumb ? thumbSize / 2 : 0);

    const normalizedX = (saturationValue.value / 100) * 2 - 1;
    const normalizedY = 1 - (brightnessValue.value / 100) * 2;

    const distance = Math.sqrt(normalizedX * normalizedX + normalizedY * normalizedY);
    let clampedX = normalizedX;
    let clampedY = normalizedY;

    if (distance > 1) {
      clampedX = normalizedX / distance;
      clampedY = normalizedY / distance;
    }

    const posX = center + clampedX * radius - thumbSize / 2;
    const posY = center + clampedY * radius - thumbSize / 2;

    return {
      transform: [
        { translateX: posX },
        { translateY: posY },
        { scale: handleScale.value }
      ]
    };
  }, [handleScale, saturationValue, brightnessValue, width, height]);

  // Background color with alpha for transparency
  const activeColorStyle = useAnimatedStyle(() => ({
    backgroundColor: `hsla(${hueValue.value}, 100%, 50%, ${alphaValue.value})`
  }), [hueValue, alphaValue]);

  const onGestureUpdate = ({ x, y }: PanGestureHandlerEventPayload) => {
    'worklet';

    if (!isGestureActive.value) return;

    const center = width.value / 2;
    const radius = center - (boundedThumb ? thumbSize / 2 : 0);

    const dx = x - center;
    const dy = y - center;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const clampedDistance = Math.min(distance, radius);
    const angle = Math.atan2(dy, dx);

    const clampedX = clampedDistance * Math.cos(angle);
    const clampedY = clampedDistance * Math.sin(angle);

    const newSaturationValue = clamp(((clampedX / radius) + 1) / 2 * 100, 100);
    const newBrightnessValue = clamp((1 - ((clampedY / radius) + 1) / 2) * 100, 100);

    if (saturationValue.value === newSaturationValue && brightnessValue.value === newBrightnessValue) return;

    saturationValue.value = newSaturationValue;
    brightnessValue.value = newBrightnessValue;

    onGestureChange();
  };

  const onGestureBegin = (event: PanGestureHandlerEventPayload) => {
    'worklet';

    const center = width.value / 2;
    const dx = event.x - center;
    const dy = event.y - center;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > center) {
      isGestureActive.value = false;
      return;
    }

    isGestureActive.value = true;
    handleScale.value = withTiming(thumbScaleAnimationValue, { duration: thumbScaleAnimationDuration });
    onGestureUpdate(event);
  };

  const onGestureFinish = () => {
    'worklet';
    isGestureActive.value = false;
    handleScale.value = withTiming(1, { duration: thumbScaleAnimationDuration });
    onGestureEnd();
  };

  const pan = Gesture.Pan().onBegin(onGestureBegin).onUpdate(onGestureUpdate).onEnd(onGestureFinish);
  const tap = Gesture.Tap().onEnd(onGestureFinish);
  const longPress = Gesture.LongPress().onEnd(onGestureFinish);
  const composed = Gesture.Simultaneous(Gesture.Exclusive(pan, tap, longPress), ...gestures);

  const onLayout = useCallback(({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    width.value = layout.width;
    height.value = layout.height;
  }, []);

  const size = typeof getHeight === 'number' ? getHeight : 200;

  return (
    <GestureDetector gesture={composed}>
      <Animated.View
        onLayout={onLayout}
        style={[
          styles.container,
          style,
          { position: 'relative', height: getHeight, borderWidth: 0, padding: 0, overflow: 'hidden' },
        ]}
      >
        {/* Checkerboard pattern layer (shows through when alpha < 1) */}
        <View style={[styles.panel, { borderRadius, overflow: 'hidden', position: 'absolute' }]} pointerEvents='none'>
          <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <Defs>
              {/* Checkerboard pattern for transparency */}
              <Pattern id="checkerboardPanel" width="20" height="20" patternUnits="userSpaceOnUse">
                <Rect width="20" height="20" fill="#ffffff" />
                <Rect width="10" height="10" fill="#c1c1c1" />
                <Rect x="10" y="10" width="10" height="10" fill="#c1c1c1" />
              </Pattern>
              {/* Circular clip */}
              <ClipPath id="circleClip">
                <Circle cx={size / 2} cy={size / 2} r={size / 2} />
              </ClipPath>
            </Defs>
            {/* Checkerboard background clipped to circle */}
            <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#checkerboardPanel)" />
          </Svg>
        </View>

        {/* Color layer with alpha transparency */}
        <Animated.View
          style={[
            styles.panel,
            { borderRadius, overflow: 'hidden', position: 'absolute' },
            activeColorStyle
          ]}
          pointerEvents='none'
        >
          <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <Defs>
              {/* White to transparent gradient (left to right for saturation) */}
              <LinearGradient id="saturationGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor="white" stopOpacity="1" />
                <Stop offset="100%" stopColor="white" stopOpacity="0" />
              </LinearGradient>
              {/* Transparent to black gradient (top to bottom for brightness) */}
              <LinearGradient id="brightnessGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="black" stopOpacity="0" />
                <Stop offset="100%" stopColor="black" stopOpacity="1" />
              </LinearGradient>
            </Defs>
            {/* Saturation and brightness gradients clipped to circle */}
            <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#saturationGradient)" />
            <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#brightnessGradient)" />
          </Svg>
        </Animated.View>

        <Thumb
          thumbShape={thumbShape}
          thumbSize={thumbSize}
          thumbColor={thumbColor}
          renderThumb={renderThumb}
          innerStyle={thumbInnerStyle}
          handleStyle={handleStyle}
          style={thumbStyle}
        />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    aspectRatio: 1,
    borderRadius: 9999,
  },
  panel: {
    width: '100%',
    height: '100%',
  },
});
