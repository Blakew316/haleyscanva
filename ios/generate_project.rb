#!/usr/bin/env ruby
# Regenerates LilacStudio.xcodeproj. Only needed if files are added or settings change:
#   gem install xcodeproj && ruby ios/generate_project.rb
require 'xcodeproj'

dir = File.expand_path(__dir__)
path = File.join(dir, 'LilacStudio.xcodeproj')
FileUtils.rm_rf(path)
project = Xcodeproj::Project.new(path)
target = project.new_target(:application, 'LilacStudio', :ios, '16.0', nil, :swift)

group = project.main_group.new_group('LilacStudio', 'LilacStudio')
sources = %w[LilacStudioApp.swift WebViewController.swift].map { |f| group.new_reference(f) }
target.add_file_references(sources)
assets = group.new_reference('Assets.xcassets')
web = group.new_reference('web')
web.last_known_file_type = 'folder'
target.add_resources([assets, web])
group.new_reference('Info.plist')

target.build_configurations.each do |config|
  config.build_settings.merge!(
    'PRODUCT_NAME' => 'LilacStudio',
    'PRODUCT_BUNDLE_IDENTIFIER' => 'studio.lilac.haley',
    'INFOPLIST_FILE' => 'LilacStudio/Info.plist',
    'GENERATE_INFOPLIST_FILE' => 'NO',
    'MARKETING_VERSION' => '1.0',
    'CURRENT_PROJECT_VERSION' => '1',
    'SWIFT_VERSION' => '5.0',
    'TARGETED_DEVICE_FAMILY' => '2',
    'IPHONEOS_DEPLOYMENT_TARGET' => '16.0',
    'CODE_SIGN_STYLE' => 'Automatic',
    'DEVELOPMENT_TEAM' => '',
    'ASSETCATALOG_COMPILER_APPICON_NAME' => 'AppIcon',
    'ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME' => 'AccentColor',
    'LD_RUNPATH_SEARCH_PATHS' => ['$(inherited)', '@executable_path/Frameworks'],
    'ENABLE_USER_SCRIPT_SANDBOXING' => 'YES'
  )
end
project.build_configurations.each { |c| c.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '16.0' }
project.save

scheme = Xcodeproj::XCScheme.new
scheme.configure_with_targets(target, nil, launch_target: true)
scheme.save_as(path, 'LilacStudio', true)
puts "Wrote #{path}"
