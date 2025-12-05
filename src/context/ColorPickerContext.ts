import { createContext, useContext } from 'react';

import type { ColorPickerContext } from '../types';

const pickerContext = createContext<ColorPickerContext>(null!);
export const PickerContextProvider = pickerContext.Provider;

export function usePickerContext() {
  const ctx = useContext(pickerContext);
  if (!ctx) {
    throw new Error('[react-native-circular-color-picker]: ColorPicker context is not ready yet!');
  }
  return ctx;
}
