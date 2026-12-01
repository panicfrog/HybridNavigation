module.exports = {
  dependency: {
    platforms: {
      android: {
        // HybridNavigationPackage 在 fabric 子包，不在库包根，需显式指定
        packageImportPath: 'import com.hybridnavigation.fabric.HybridNavigationPackage;',
        packageInstance: 'new HybridNavigationPackage()',
        // 手写 CMakeLists：把 common/cpp 里自定义的 HybridScreenShadowNode/ComponentDescriptor
        // 跟 codegen 生成的 cpp 一起编译（HybridScreen 用了 interfaceOnly: true，codegen 不生成它的 ShadowNode）
        cmakeListsPath: 'src/main/jni/CMakeLists.txt',
        // HybridScreen 用了 interfaceOnly: true，codegen 扫描不到它的 descriptor，需显式补上，
        // 否则 autolinking.cpp 不会注册它（参考 react-native-safe-area-context 对 RNCSafeAreaView 的做法）
        componentDescriptors: [
          'HybridContainerComponentDescriptor',
          'HybridScreenComponentDescriptor',
        ],
      },
    },
  },
};
