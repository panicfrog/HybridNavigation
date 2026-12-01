#include "HybridScreenState.h"

namespace facebook {
namespace react {

#ifdef ANDROID
folly::dynamic HybridScreenState::getDynamic() const {
  folly::dynamic data = folly::dynamic::object();
  data["frameWidth"] = frameSize.width;
  data["frameHeight"] = frameSize.height;
  return data;
}
#endif

} // namespace react
} // namespace facebook