import { registerScreen } from './HybridNavigation';
import type { ScreenRegistry } from './types';

/// 批量注册 RN 页面到 YYPRouter（platform = REACT_NATIVE）。
/// schema 通过 zod-to-json-schema 转 JSON Schema 字符串发给原生作为 metadata；
/// title 作为原生导航栏标题（Android header / iOS UINavigationBar）。
export function registerScreens(screens: ScreenRegistry, module: string = 'default'): void {
  Object.entries(screens).forEach(([routePath, def]) => {
    registerScreen(routePath, def, module);
  });
}
