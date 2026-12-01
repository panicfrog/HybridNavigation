# cocoapods-spm 0.1.20 + RN 0.85 组合的三个问题，pod install 后运行本脚本修复：
#   ruby example/ios/scripts/post_pod_install_fix.rb
# 1) AddSpmPkgs hook 把 SPM productRef 塞进 target.dependencies（PBXTargetDependency），
#    Xcode 26 加载时报 removeUsedProduct: unrecognized selector（"project is damaged"）。
#    正确结构是 target.packageProductDependencies。只保留 HybridNavigation pod target 上的
#    （app 聚合 target 上的会跟 resources 脚本重复拷 bundle）。
# 2) resources.sh 手动 install_resource swift-json-schema_JSONSchema.bundle 与 Xcode SPM
#    自动拷贝撞 "Multiple commands produce"。删掉脚本里那行 + output xcfilelist 条目。
# 3) cocoapods-spm 给聚合 target 的 OTHER_LDFLAGS 加 -l"JSONSchema.o" 等手动链接，
#    与 packageProductDependencies 的自动链接重复 → 4399 duplicate symbols。删掉这些 -l。
# 另：Pod::Project UUID 计数器撞 rootObject 的问题由 fix_cocoapods_spm_uuid.rb 在
# pod install 时经 RUBYOPT 注入解决（见 hybridnav-build-env 记忆）。
require "fileutils"

ios_dir = File.expand_path("..", __dir__)
p = File.join(ios_dir, "Pods/Pods.xcodeproj/project.pbxproj")
src = File.read(p)

spm = {}
src.scan(/\t\t([0-9A-F]{12,24}) \/\* [^*]+ \*\/ = \{\n\t\t\tisa = PBXTargetDependency;\n\t\t\tname = ([^;]+);\n\t\t\tproductRef = ([0-9A-F]{12,24})[^\n]*\n\t\t\};\n/) do |u, n, pr|
  spm[u] = [n, pr]
end
prod_names = Hash[src.scan(/\t\t([0-9A-F]{12,24}) \/\* (.+?) \*\/ = \{\n\t\t\tisa = XCSwiftPackageProductDependency;/)]
puts "SPM target deps found: #{spm.size}"

edits = []
src.to_enum(:scan, /\t\t\tisa = PBXNativeTarget;/).each do
  t = Regexp.last_match
  blk_start = src.rindex("\n\t\t", t.begin(0)) + 1
  blk_end = src.index("\n\t\t};", t.end(0)) + "\n\t\t};".length
  block = src[blk_start...blk_end]
  name = block[/\n\t\t\tname = "?([^";]+)"?;/, 1]
  dep_m = block.match(/\n\t\t\tdependencies = \((.*?)\n\t\t\t\);/m)
  next unless dep_m
  prods = []
  new_dep = dep_m[1].gsub(/\n\t{4}([0-9A-F]{12,24}) \/\* [^*]+ \*\//) do
    if spm.key?($1)
      prods << spm[$1][1]
      ""
    else
      Regexp.last_match(0)
    end
  end
  next if prods.empty?
  repl = "\n\t\t\tdependencies = (#{new_dep}\n\t\t\t);"
  if name == "HybridNavigation"
    prods.uniq!
    lines = prods.map { |pu| "\n\t\t\t\t#{pu} /* #{prod_names[pu] || pu} */," }.join
    repl = "\n\t\t\tpackageProductDependencies = (#{lines}\n\t\t\t);" + repl
  end
  edits << [blk_start, blk_end, block.sub(dep_m[0], repl), name]
end
edits.reverse.each do |s, e, nb, name|
  src[s...e] = nb
  puts "patched target: #{name}"
end
spm.each_key do |u|
  src.gsub!(/\t\t#{u} \/\* [^*]+ \*\/ = \{\n\t\t\tisa = PBXTargetDependency;\n\t\t\tname = [^;]+;\n\t\t\tproductRef = [0-9A-F]{12,24}[^\n]*\n\t\t\};\n/, "")
end
src.gsub!("\t\t\tminimizedProjectReferenceProxies = 0;\n", "")
src.gsub!("\t\t\tpreferredProjectObjectVersion = 100;\n", "")
File.write(p, src)

support = File.join(ios_dir, "Pods/Target Support Files/Pods-HybridNavigationDemo")
rp = File.join(support, "Pods-HybridNavigationDemo-resources.sh")
r = File.read(rp)
old = "install_resource \"${PODS_CONFIGURATION_BUILD_DIR}/swift-json-schema_JSONSchema.bundle\"\n"
if r.include?(old)
  File.write(rp, r.sub(old, "# bundle 由 Xcode SPM 集成自动拷入 app，脚本重复拷会撞 Multiple commands produce\n"))
  puts "resources.sh patched"
end
Dir[File.join(support, "Pods-HybridNavigationDemo-resources-*-output-files.xcfilelist")].each do |f|
  c = File.read(f)
  File.write(f, c.lines.reject { |l| l.include?("swift-json-schema_JSONSchema.bundle") }.join)
end
%w[debug release].each do |cfg|
  f = File.join(support, "Pods-HybridNavigationDemo.#{cfg}.xcconfig")
  c = File.read(f)
  n = c.gsub(/-l"(InternalCollectionsUtilities|JSONSchema|JSONSchemaBuilder|JSONSchemaConversion|OrderedCollections|OrderedJSON)\.o" ?/, "")
  File.write(f, n)
  puts "#{cfg}.xcconfig dedup -l flags"
end
puts "done"
