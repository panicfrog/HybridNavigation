#pragma once

#include <jsi/jsi.h>
#include <react/renderer/graphics/Size.h>

#ifdef ANDROID
#include <folly/dynamic.h>
#include <react/renderer/mapbuffer/MapBuffer.h>
#include <react/renderer/mapbuffer/MapBufferBuilder.h>
#endif

namespace facebook {
namespace react {

// HybridScreen 的真实原生尺寸（Android Fragment wrapper / iOS VC.view 实际布局大小）。
// 用来覆盖 Yoga 从 App 根 Surface 拿到的全屏约束，见 HybridScreenComponentDescriptor。
class JSI_EXPORT HybridScreenState final {
 public:
  using Shared = std::shared_ptr<const HybridScreenState>;

  HybridScreenState(){};

#ifdef ANDROID
  HybridScreenState(HybridScreenState const &previousState, folly::dynamic data)
      : frameSize(Size{
            (Float)data["frameWidth"].getDouble(),
            (Float)data["frameHeight"].getDouble()}){};
#endif

  Size frameSize{};

#ifdef ANDROID
  folly::dynamic getDynamic() const;
  MapBuffer getMapBuffer() const {
    return MapBufferBuilder::EMPTY();
  };
#endif
};

} // namespace react
} // namespace facebook