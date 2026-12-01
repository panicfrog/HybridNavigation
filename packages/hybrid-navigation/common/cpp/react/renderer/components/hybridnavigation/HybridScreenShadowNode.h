#pragma once

#include <jsi/jsi.h>
#include <react/renderer/components/hybridnavigation/EventEmitters.h>
#include <react/renderer/components/hybridnavigation/Props.h>
#include <react/renderer/components/hybridnavigation/HybridScreenState.h>
#include <react/renderer/components/view/ConcreteViewShadowNode.h>

namespace facebook {
namespace react {

JSI_EXPORT extern const char HybridScreenComponentName[];

// ShadowNode for <HybridScreen>。State 换成手写 HybridScreenState（真实原生尺寸），
// Props/EventEmitter 仍复用 codegen 生成的（interfaceOnly: true 只跳过 ShadowNode/Descriptor 生成）。
class JSI_EXPORT HybridScreenShadowNode final
    : public ConcreteViewShadowNode<
          HybridScreenComponentName,
          HybridScreenProps,
          HybridScreenEventEmitter,
          HybridScreenState> {
  using ConcreteViewShadowNode::ConcreteViewShadowNode;
};

} // namespace react
} // namespace facebook