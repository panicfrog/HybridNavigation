#pragma once

// 手写 shim：autolinking.cpp 固定 #include <hybridnavigation.h>，解析到本目录（CMakeLists 里
// target_include_directories 把 "." 放在 codegen 生成目录前面）。codegen 生成的同名头只声明
// hybridnavigation_ModuleProvider（本库无自定义 TurboModule，实现是 return nullptr），
// 这里补上自定义 HybridScreenComponentDescriptor 的 include，让 autolinking.cpp 能找到符号。
#include <ReactCommon/JavaTurboModule.h>
#include <ReactCommon/TurboModule.h>
#include <jsi/jsi.h>
#include <react/renderer/components/hybridnavigation/HybridScreenComponentDescriptor.h>

namespace facebook {
namespace react {

JSI_EXPORT
std::shared_ptr<TurboModule> hybridnavigation_ModuleProvider(
    const std::string &moduleName,
    const JavaTurboModule::InitParams &params);

} // namespace react
} // namespace facebook