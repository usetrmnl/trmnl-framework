# frozen_string_literal: true

module Framework
  # The published cuts of plugins.min.css, each holding only the rules one kind of screen can use.
  module ScreenStylesheets
    SCREENS = {
      'md-1bit' => %w[screen--md screen--1bit],
      'md-2bit' => %w[screen--md screen--2bit],
      'lg-4bit' => %w[screen--lg screen--4bit]
    }.freeze
    OPTIONAL_CLASSES = %w[screen--sm screen--md screen--lg screen--8bit screen--16bit screen--portrait screen--dark-mode].freeze

    def self.names = SCREENS.keys

    def self.path(name) = "screens/#{name}.min.css"

    def self.excluded_classes(name)
      (OPTIONAL_CLASSES | Devices.palettes.map { |palette| palette['framework_class'] }) - SCREENS.fetch(name)
    end

    # Nil when no cut holds every rule these classes can match, so the caller needs the full bundle.
    def self.name_for(screen_classes)
      names.find { |name| (SCREENS[name] - screen_classes).empty? && !excluded_classes(name).intersect?(screen_classes) }
    end
  end
end
