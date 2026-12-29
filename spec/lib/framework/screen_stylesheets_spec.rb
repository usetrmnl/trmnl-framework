# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Framework::ScreenStylesheets do
  subject(:stylesheets) { described_class }

  describe '.excluded_classes' do
    it 'keeps the classes the screen carries' do
      expect(stylesheets.excluded_classes('md-1bit')).not_to include('screen--md', 'screen--1bit')
    end

    it 'names the other sizes, palettes and modes' do
      expect(stylesheets.excluded_classes('md-1bit'))
        .to include('screen--lg', 'screen--2bit', 'screen--color-4bwry', 'screen--portrait', 'screen--dark-mode')
    end
  end

  describe '.name_for' do
    it 'finds the cut for a TRMNL OG screen in black and white' do
      expect(stylesheets.name_for(%w[screen screen--ogv2 screen--1bit screen--density-1x screen--md])).to eq('md-1bit')
    end

    it 'finds the cut for a TRMNL X screen' do
      expect(stylesheets.name_for(%w[screen screen--v2 screen--4bit screen--density-2x screen--lg])).to eq('lg-4bit')
    end

    it 'is nil for a dark screen' do
      expect(stylesheets.name_for(%w[screen screen--md screen--1bit screen--dark-mode])).to be_nil
    end

    it 'is nil when a nested screen carries another palette' do
      expect(stylesheets.name_for(%w[screen screen--md screen--1bit screen--2bit])).to be_nil
    end

    it 'is nil for a color panel' do
      expect(stylesheets.name_for(%w[screen screen--md screen--color-4bwry])).to be_nil
    end

    it 'is nil without a palette class' do
      expect(stylesheets.name_for(%w[screen screen--md])).to be_nil
    end
  end
end
