
import React, { useEffect } from 'react';
import { ViewStyle } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withDelay, 
  withTiming, 
  Easing 
} from 'react-native-reanimated';

interface MotionWrapperProps {
  children: React.ReactNode;
  delay?: number;
  type?: 'fade-up' | 'fade-in' | 'slide-in-right';
  style?: ViewStyle;
}

const MotionWrapper: React.FC<MotionWrapperProps> = ({ 
  children, 
  delay = 0, 
  type = 'fade-up',
  style
}) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(type === 'fade-up' ? 20 : 0);
  const translateX = useSharedValue(type === 'slide-in-right' ? 30 : 0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 600, easing: Easing.out(Easing.quad) }));
    translateY.value = withDelay(delay, withTiming(0, { duration: 600, easing: Easing.out(Easing.quad) }));
    translateX.value = withDelay(delay, withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) }));
  }, [delay, type]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
      ],
    };
  });

  return (
    <Animated.View style={[animatedStyle, style]}>
      {children}
    </Animated.View>
  );
};

export default MotionWrapper;

