import type { StyleProp, ViewStyle, ImageStyle, TextStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import type { Gesture } from 'react-native-gesture-handler/lib/typescript/handlers/gestures/gesture';
import type { SupportedColorFormats } from './colorKit/types';

export type ColorFormatsObject = Record<'hex' | 'rgb' | 'rgba' | 'hsl' | 'hsla' | 'hsv' | 'hsva' | 'hwb' | 'hwba', string>;

export type ThumbShapeType =
  | 'ring'
  | 'solid'
  | 'hollow'
  | 'line'
  | 'plus'
  | 'pill'
  | 'triangleUp'
  | 'triangleDown'
  | 'doubleTriangle'
  | 'rect'
  | 'circle';

export type RenderThumbProps = {
  positionStyle: StyleProp<ViewStyle | ImageStyle | TextStyle>;
  width: number;
  height: number;
  adaptiveColor: SharedValue<string>;
  currentColor: SharedValue<string>;
  initialColor: string;
};

export type RenderThumbType = React.FC<RenderThumbProps>;

export type ThumbProps = {
  thumbColor?: string;
  handleStyle: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  renderThumb?: RenderThumbType;
  vertical?: boolean;
  adaptSpectrum?: boolean;
  channel?: 'h' | 's' | 'v' | 'a';
  thumbShape?: ThumbShapeType;
  thumbSize: number;
};

export interface ColorPickerContext {
  hueValue: SharedValue<number>;
  saturationValue: SharedValue<number>;
  brightnessValue: SharedValue<number>;
  alphaValue: SharedValue<number>;
  adaptSpectrum: boolean;
  setColor: (color: SupportedColorFormats, duration?: number) => void;
  sliderThickness: number;
  thumbSize: number;
  thumbShape: ThumbShapeType;
  thumbColor: string | undefined;
  thumbStyle: StyleProp<ViewStyle>;
  thumbScaleAnimationValue: number;
  thumbScaleAnimationDuration: number;
  boundedThumb: boolean;
  thumbInnerStyle: StyleProp<ViewStyle>;
  renderThumb: RenderThumbType | undefined;
  value: string;
  returnedResults: (color?: SupportedColorFormats) => ColorFormatsObject;
  onGestureEnd: (color?: SupportedColorFormats) => void;
  onGestureChange: (color?: SupportedColorFormats) => void;
}

export interface ColorPickerProps {
  adaptSpectrum?: boolean;
  sliderThickness?: number;
  thumbAnimationDuration?: number;
  thumbSize?: number;
  thumbShape?: ThumbShapeType;
  thumbColor?: string;
  thumbStyle?: StyleProp<ViewStyle>;
  thumbScaleAnimationValue?: number;
  thumbScaleAnimationDuration?: number;
  boundedThumb?: boolean;
  thumbInnerStyle?: StyleProp<ViewStyle>;
  renderThumb?: RenderThumbType;
  style?: StyleProp<ViewStyle>;
  value?: string;
  onChange?: (colors: ColorFormatsObject) => void;
  onChangeJS?: (colors: ColorFormatsObject) => void;
  onComplete?: (colors: ColorFormatsObject) => void;
  onCompleteJS?: (colors: ColorFormatsObject) => void;
  children?: React.ReactNode;
}

export interface ColorPickerRef {
  setColor: (color: string, duration?: number) => void;
}

export interface PanelProps {
  thumbSize?: number;
  thumbColor?: string;
  thumbShape?: ThumbShapeType;
  boundedThumb?: boolean;
  thumbStyle?: StyleProp<ViewStyle>;
  thumbInnerStyle?: StyleProp<ViewStyle>;
  renderThumb?: RenderThumbType;
  thumbScaleUpValue?: number;
  thumbScaleUpDuration?: number;
  gestures?: Gesture[];
  style?: StyleProp<ViewStyle>;
}

export interface SliderProps {
  thumbSize?: number;
  thumbColor?: string;
  thumbShape?: ThumbShapeType;
  boundedThumb?: boolean;
  thumbStyle?: StyleProp<ViewStyle>;
  thumbInnerStyle?: StyleProp<ViewStyle>;
  renderThumb?: RenderThumbType;
  thumbScaleAnimationValue?: number;
  thumbScaleAnimationDuration?: number;
  sliderThickness?: number;
  reverse?: boolean;
  vertical?: boolean;
  adaptSpectrum?: boolean;
  gestures?: Gesture[];
  style?: StyleProp<ViewStyle>;
}
