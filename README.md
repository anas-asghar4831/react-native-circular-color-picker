# React Native Circular Color Picker

A circular color picker component for React Native with SVG-based gradients and transparency support.

## Features

- Circular color picker with saturation/brightness control
- SVG-based gradients (no image assets required)
- Transparency/alpha support with checkerboard visualization
- Saturation, Brightness, and Opacity sliders
- Customizable thumbs with multiple built-in shapes
- Full TypeScript support
- Works on iOS, Android, and Web

## Installation

```bash
npm install react-native-circular-color-picker
```

### Peer Dependencies

Make sure you have these peer dependencies installed:

```bash
npm install react-native-gesture-handler react-native-reanimated react-native-svg
```

## Usage

```tsx
import React from 'react';
import { View, Text } from 'react-native';
import {
  ColorPicker,
  CircularColorPicker,
  SaturationSlider,
  BrightnessSlider,
  OpacitySlider,
} from 'react-native-circular-color-picker';

export default function App() {
  return (
    <ColorPicker
      value="#ff0000"
      onCompleteJS={(colors) => console.log(colors.hex)}
    >
      <View style={{ alignItems: 'center', gap: 20 }}>
        <CircularColorPicker style={{ width: 200, height: 200 }} />
        <SaturationSlider style={{ width: 250, height: 30 }} />
        <BrightnessSlider style={{ width: 250, height: 30 }} />
        <OpacitySlider style={{ width: 250, height: 30 }} />
      </View>
    </ColorPicker>
  );
}
```

## Components

### ColorPicker

The main wrapper component that provides color context to all child components.

```tsx
<ColorPicker
  value="#ff0000"           // Initial color
  onChange={(colors) => {}} // Called on UI thread during gesture
  onChangeJS={(colors) => {}} // Called on JS thread during gesture
  onComplete={(colors) => {}} // Called on UI thread when gesture ends
  onCompleteJS={(colors) => {}} // Called on JS thread when gesture ends
  thumbSize={35}
  thumbShape="ring"
  adaptSpectrum={false}
>
  {/* Color picker components */}
</ColorPicker>
```

### CircularColorPicker

A circular panel for adjusting saturation (horizontal) and brightness (vertical).

```tsx
<CircularColorPicker
  style={{ width: 200, height: 200 }}
  thumbSize={35}
  thumbShape="ring"
/>
```

### SaturationSlider

A slider for adjusting color saturation.

```tsx
<SaturationSlider
  style={{ width: 250, height: 30 }}
  vertical={false}
  reverse={false}
/>
```

### BrightnessSlider

A slider for adjusting color brightness/value.

```tsx
<BrightnessSlider
  style={{ width: 250, height: 30 }}
  vertical={false}
  reverse={false}
/>
```

### OpacitySlider

A slider for adjusting color opacity/alpha with checkerboard transparency visualization.

```tsx
<OpacitySlider
  style={{ width: 250, height: 30 }}
  vertical={false}
  reverse={false}
/>
```

## Thumb Shapes

Built-in thumb shapes: `ring`, `solid`, `hollow`, `line`, `plus`, `pill`, `triangleUp`, `triangleDown`, `doubleTriangle`, `rect`, `circle`

## Color Formats

The `onChange` and `onComplete` callbacks provide colors in multiple formats:

```ts
{
  hex: '#ff0000',
  rgb: 'rgb(255, 0, 0)',
  rgba: 'rgba(255, 0, 0, 1)',
  hsl: 'hsl(0, 100%, 50%)',
  hsla: 'hsla(0, 100%, 50%, 1)',
  hsv: 'hsv(0, 100%, 100%)',
  hsva: 'hsva(0, 100%, 100%, 1)',
  hwb: 'hwb(0, 0%, 0%)',
  hwba: 'hwb(0 0% 0% / 1)'
}
```

## License

MIT
