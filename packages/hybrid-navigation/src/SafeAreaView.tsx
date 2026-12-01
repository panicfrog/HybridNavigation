import React from 'react';
import { View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from './SafeAreaContext';

type Edge = 'top' | 'bottom' | 'left' | 'right';

export interface SafeAreaViewProps extends ViewProps {
  /// 要避让的边，默认四边都避让
  edges?: Edge[];
}

/// 轻量便利组件：把当前页面（HybridScreen）的真实 safe area insets 换算成 padding。
/// 不追求跟 react-native-safe-area-context 完全 API 兼容，够常见场景用即可。
export default function SafeAreaView({ edges, style, ...props }: SafeAreaViewProps) {
  const insets = useSafeAreaInsets();
  const active = edges ?? (['top', 'bottom', 'left', 'right'] as Edge[]);
  const padding = {
    paddingTop: active.includes('top') ? insets.top : 0,
    paddingBottom: active.includes('bottom') ? insets.bottom : 0,
    paddingLeft: active.includes('left') ? insets.left : 0,
    paddingRight: active.includes('right') ? insets.right : 0,
  };
  return <View style={[style, padding]} {...props} />;
}