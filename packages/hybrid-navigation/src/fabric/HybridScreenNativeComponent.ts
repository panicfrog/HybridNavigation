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

export default codegenNativeComponent<NativeProps>('HybridScreen');
