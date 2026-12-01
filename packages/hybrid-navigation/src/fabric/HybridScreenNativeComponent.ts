import type { CodegenTypes as CT, ViewProps } from 'react-native';
import { codegenNativeComponent } from 'react-native';

type ScreenEvent = Readonly<{ routeID: string }>;

type SafeAreaInsetsEvent = Readonly<{
  top: CT.Double;
  bottom: CT.Double;
  left: CT.Double;
  right: CT.Double;
}>;

export interface NativeProps extends ViewProps {
  routeID: string;
  routePath: string;

  onWillAppear?: CT.DirectEventHandler<ScreenEvent> | undefined;
  onDidAppear?: CT.DirectEventHandler<ScreenEvent> | undefined;
  onWillDisappear?: CT.DirectEventHandler<ScreenEvent> | undefined;
  onDidDisappear?: CT.DirectEventHandler<ScreenEvent> | undefined;
  onNativeDismiss?: CT.DirectEventHandler<ScreenEvent> | undefined;
  onSafeAreaInsetsChange?: CT.DirectEventHandler<SafeAreaInsetsEvent> | undefined;
}

// interfaceOnly: true —— 跳过 codegen 自动生成 ShadowNode/ComponentDescriptor，
// 由 common/cpp 里手写的 HybridScreenShadowNode/HybridScreenComponentDescriptor 接管
// （Props/EventEmitters/States 仍照常生成）。参考 react-native-safe-area-context 的 RNCSafeAreaView。
export default codegenNativeComponent<NativeProps>('HybridScreen', { interfaceOnly: true });
