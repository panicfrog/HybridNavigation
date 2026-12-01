#pragma once

#include <react/renderer/components/hybridnavigation/HybridScreenShadowNode.h>
#include <react/renderer/core/ConcreteComponentDescriptor.h>

namespace facebook {
namespace react {

// Descriptor for <HybridScreen>。收到 native 上报的真实尺寸（State.frameSize 非零）时，
// 强制覆盖 Yoga 从 App 根 Surface 拿到的全屏约束，改用这一个页面实际的原生容器尺寸。
// 参考 react-native-screens RNSScreenComponentDescriptor / react-native-safe-area-context
// RNCSafeAreaViewComponentDescriptor 的同一套 adopt() + setSize 模式。
class HybridScreenComponentDescriptor final
    : public ConcreteComponentDescriptor<HybridScreenShadowNode> {
  using ConcreteComponentDescriptor::ConcreteComponentDescriptor;

  void adopt(ShadowNode &shadowNode) const override {
    auto &concreteShadowNode = static_cast<HybridScreenShadowNode &>(shadowNode);
    auto state = std::static_pointer_cast<const HybridScreenShadowNode::ConcreteState>(
        concreteShadowNode.getState());
    if (state) {
      auto frameSize = state->getData().frameSize;
      if (frameSize.width != 0 && frameSize.height != 0) {
        static_cast<YogaLayoutableShadowNode &>(concreteShadowNode).setSize(frameSize);
      }
    }
    ConcreteComponentDescriptor::adopt(shadowNode);
  }
};

} // namespace react
} // namespace facebook