# cocoapods-spm 0.1.20 bug workaround (load via RUBYOPT before pod install):
# The AddSpmPkgs post_integrate hook creates objects on a Pods project instance whose
# sequential UUID counter (@generated_uuids) is empty while the project already holds
# thousands of objects. New objects then reuse UUIDs from index 0 — overwriting
# rootObject (46EB2E00000000) and early groups -> Xcode: "The project Pods is damaged".
# Fix: intercept object creation; when a generated UUID collides, advance the counter
# past ALL existing sequential UUIDs and retry.
require "xcodeproj"
module SpmUuidCollisionFix
  def new(klass)
    obj = super
    if defined?(Pod::Project) && is_a?(Pod::Project) && objects_by_uuid.key?(obj.uuid)
      prefix = instance_variable_get(:@uuid_prefix)
      if prefix
        max = -1
        objects_by_uuid.each_key do |uuid|
          if uuid =~ /\A#{prefix[0,6]}([0-9A-F]{7})0\z/
            idx = $1.to_i(16)
            max = idx if idx > max
          end
        end
        instance_variable_set(:@generated_uuids, Array.new(max + 1) { |i| format('%.6s%07X0', prefix, i) })
        instance_variable_set(:@available_uuids, [])
        obj = super
      end
    end
    obj
  end
end
Xcodeproj::Project.prepend(SpmUuidCollisionFix)
