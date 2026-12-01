import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import HybridScreenNativeComponent from './fabric/HybridScreenNativeComponent';
import { SafeAreaInsetsContext, type EdgeInsets } from './SafeAreaContext';

interface HybridScreenProps {
  routeID: string;
  routePath: string;
  children: React.ReactNode;
  onNativeDismiss?: (routeID: string) => void;
  onWillAppear?: (routeID: string) => void;
  onDidAppear?: (routeID: string) => void;
  onWillDisappear?: (routeID: string) => void;
  onDidDisappear?: (routeID: string) => void;
}

const ZERO_INSETS: EdgeInsets = { top: 0, bottom: 0, left: 0, right: 0 };

export default function HybridScreen({
  routeID,
  routePath,
  children,
  onNativeDismiss,
  onWillAppear,
  onDidAppear,
  onWillDisappear,
  onDidDisappear,
}: HybridScreenProps) {
  const [insets, setInsets] = useState<EdgeInsets>(ZERO_INSETS);

  return (
    <HybridScreenNativeComponent
      style={StyleSheet.absoluteFill}
      routeID={routeID}
      routePath={routePath}
      onNativeDismiss={(e) => onNativeDismiss?.(e.nativeEvent.routeID)}
      onWillAppear={(e) => onWillAppear?.(e.nativeEvent.routeID)}
      onDidAppear={(e) => onDidAppear?.(e.nativeEvent.routeID)}
      onWillDisappear={(e) => onWillDisappear?.(e.nativeEvent.routeID)}
      onDidDisappear={(e) => onDidDisappear?.(e.nativeEvent.routeID)}
      onSafeAreaInsetsChange={(e) => setInsets(e.nativeEvent)}>
      <SafeAreaInsetsContext.Provider value={insets}>{children}</SafeAreaInsetsContext.Provider>
    </HybridScreenNativeComponent>
  );
}
