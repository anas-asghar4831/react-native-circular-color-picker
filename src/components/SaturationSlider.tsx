import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, useAnimatedProps } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

import { usePickerContext } from '../context/ColorPickerContext';
import { Thumb } from './Thumb/Thumb';
import { clamp, getStyle, HSVA2HSLA_string } from '../utils';

import type { SliderProps } from '../types';
import type { LayoutChangeEvent } from 'react-native';
import type { PanGestureHandlerEventPayload } from 'react-native-gesture-handler';

const AnimatedStop = Animated.createAnimatedComponent(Stop);

/**
 * SaturationSlider - A slider for adjusting color saturation.
 * Syncs with horizontal movement on CircularColorPicker.
 */
export function SaturationSlider({ gestures = [], style = {}, vertical = false, reverse = false, ...props }: SliderProps) {
  const { hueValue, saturationValue, brightnessValue, alphaValue, onGestureChange, onGestureEnd, ...ctx } = usePickerContext();

  const thumbShape = props.thumbShape ?? ctx.thumbShape,
    thumbSize = props.thumbSize ?? ctx.thumbSize,
    thumbColor = props.thumbColor ?? ctx.thumbColor,
    boundedThumb = props.boundedThumb ?? ctx.boundedThumb,
    renderThumb = props.renderThumb ?? ctx.renderThumb,
    thumbStyle = props.thumbStyle ?? ctx.thumbStyle ?? {},
    thumbInnerStyle = props.thumbInnerStyle ?? ctx.thumbInnerStyle ?? {},
    thumbScaleAnimationValue = props.thumbScaleAnimationValue ?? ctx.thumbScaleAnimationValue,
    thumbScaleAnimationDuration = props.thumbScaleAnimationDuration ?? ctx.thumbScaleAnimationDuration,
    adaptSpectrum = props.adaptSpectrum ?? ctx.adaptSpectrum,
    sliderThickness = props.sliderThickness ?? ctx.sliderThickness;

  const borderRadius = getStyle(style, 'borderRadius') ?? 5,
    getWidth = getStyle(style, 'width'),
    getHeight = getStyle(style, 'height');

  const width = useSharedValue(vertical ? sliderThickness : typeof getWidth === 'number' ? getWidth : 250);
  const height = useSharedValue(!vertical ? sliderThickness : typeof getHeight === 'number' ? getHeight : 30);
  const handleScale = useSharedValue(1);

  const handleStyle = useAnimatedStyle(() => {
    const length = (vertical ? height.value : width.value) - (boundedThumb ? thumbSize : 0),
      percent = (saturationValue.value / 100) * length,
      pos = (reverse ? length - percent : percent) - (boundedThumb ? 0 : thumbSize / 2),
      posY = vertical ? pos : height.value / 2 - thumbSize / 2,
      posX = vertical ? width.value / 2 - thumbSize / 2 : pos;

    return { transform: [{ translateY: posY }, { translateX: posX }, { scale: handleScale.value }] };
  }, [height, width, saturationValue, handleScale]);

  const onGestureUpdate = ({ x, y }: PanGestureHandlerEventPayload) => {
    'worklet';

    const length = (vertical ? height.value : width.value) - (boundedThumb ? thumbSize : 0),
      pos = clamp((vertical ? y : x) - (boundedThumb ? thumbSize / 2 : 0), length),
      value = (pos / length) * 100,
      newSaturationValue = reverse ? 100 - value : value;

    if (saturationValue.value === newSaturationValue) return;

    saturationValue.value = newSaturationValue;

    onGestureChange();
  };

  const onGestureBegin = (event: PanGestureHandlerEventPayload) => {
    'worklet';
    handleScale.value = withTiming(thumbScaleAnimationValue, { duration: thumbScaleAnimationDuration });
    onGestureUpdate(event);
  };

  const onGestureFinish = () => {
    'worklet';
    handleScale.value = withTiming(1, { duration: thumbScaleAnimationDuration });
    onGestureEnd();
  };

  const pan = Gesture.Pan().onBegin(onGestureBegin).onUpdate(onGestureUpdate).onEnd(onGestureFinish);
  const tap = Gesture.Tap().onEnd(onGestureFinish);
  const longPress = Gesture.LongPress().onEnd(onGestureFinish);
  const composed = Gesture.Simultaneous(Gesture.Exclusive(pan, tap, longPress), ...gestures);

  const onLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    if (!vertical) width.value = layout.width;
    if (vertical) height.value = layout.height;
  };

  const thicknessStyle = vertical ? { width: sliderThickness } : { height: sliderThickness };

  // Animated props for the saturated color stop
  const saturatedColorProps = useAnimatedProps(() => {
    const color = HSVA2HSLA_string(hueValue.value, 100, adaptSpectrum ? brightnessValue.value : 100, 1);
    return { stopColor: color };
  });

  const sliderWidth = typeof getWidth === 'number' ? getWidth : 250;
  const sliderHeight = typeof getHeight === 'number' ? getHeight : 30;

  return (
    <GestureDetector gesture={composed}>
      <Animated.View
        onLayout={onLayout}
        style={[
          style,
          { position: 'relative', borderRadius, borderWidth: 0, padding: 0, overflow: 'hidden' },
          thicknessStyle,
        ]}
      >
        <View style={[styles.sliderContent, { borderRadius, overflow: 'hidden' }]} pointerEvents='none'>
          <Svg width="100%" height="100%" viewBox={`0 0 ${sliderWidth} ${sliderHeight}`} preserveAspectRatio="none">
            <Defs>
              <LinearGradient
                id="saturationSliderGradient"
                x1={reverse ? "100%" : "0%"}
                y1="0%"
                x2={reverse ? "0%" : "100%"}
                y2="0%"
              >
                <Stop offset="0%" stopColor="white" stopOpacity="1" />
                <AnimatedStop offset="100%" stopOpacity="1" animatedProps={saturatedColorProps} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#saturationSliderGradient)" rx={borderRadius} />
          </Svg>
        </View>

        <Thumb
          channel='s'
          thumbShape={thumbShape}
          thumbSize={thumbSize}
          thumbColor={thumbColor}
          renderThumb={renderThumb}
          innerStyle={thumbInnerStyle}
          handleStyle={handleStyle}
          style={thumbStyle}
          adaptSpectrum={adaptSpectrum}
          vertical={vertical}
        />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  sliderContent: {
    flex: 1,
  },
});
