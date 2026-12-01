import { createContext, useContext } from 'react';

export interface EdgeInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

const ZERO_INSETS: EdgeInsets = { top: 0, bottom: 0, left: 0, right: 0 };

/// 每个 HybridScreen 实例挂一个 Provider（值来自原生上报的真实 safe area）。
/// 不在 HybridScreen 内部使用时（比如独立测试）默认全 0。
export const SafeAreaInsetsContext = createContext<EdgeInsets>(ZERO_INSETS);

export function useSafeAreaInsets(): EdgeInsets {
  return useContext(SafeAreaInsetsContext);
}