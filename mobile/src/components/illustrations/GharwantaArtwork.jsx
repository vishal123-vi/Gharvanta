import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { COLORS } from '../../theme/tokens';

/**
 * Gharwanta brand logo: home roof + artisanal earthen jar + fresh leaf.
 */
export function GharwantaLogo({ size = 88 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Circle cx="60" cy="60" r="56" fill={COLORS.primary} />
      <Circle cx="60" cy="60" r="49" fill="#92400E" opacity={0.35} />
      {/* Home roof */}
      <Path
        d="M28 54L60 28L92 54"
        stroke={COLORS.primaryLight}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Traditional earthen jar */}
      <Path
        d="M44 56H76L73 63C80 68 83 76 80 86C78 93 70 97 60 97C50 97 42 93 40 86C37 76 40 68 47 63L44 56Z"
        fill="#FFFBEB"
      />
      <Rect x="42" y="51" width="36" height="7" rx="3.5" fill={COLORS.primaryLight} />
      {/* Fresh handmade leaf */}
      <Path
        d="M60 72C60 72 70 70 72 79C64 82 60 78 60 72Z"
        fill={COLORS.secondary}
      />
      <Path
        d="M60 75C60 75 51 73 49 81C56 84 60 80 60 75Z"
        fill="#4ADE80"
      />
    </Svg>
  );
}

/**
 * Slide 1: Discover Homemade Products (jars, spices, woven basket).
 */
export function DiscoverIllustration({ size = 220 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      <Circle cx="120" cy="120" r="102" fill="#FEF3C7" />
      <Circle cx="120" cy="120" r="82" fill="#FDE68A" opacity={0.55} />
      {/* Wooden shelf */}
      <Rect x="40" y="170" width="160" height="12" rx="6" fill="#92400E" />
      {/* Left Pickle Jar */}
      <G>
        <Rect x="58" y="96" width="52" height="74" rx="14" fill="#FFFBEB" stroke="#B45309" strokeWidth="3" />
        <Rect x="64" y="84" width="40" height="12" rx="4" fill="#D97706" />
        <Rect x="65" y="114" width="38" height="44" rx="8" fill="#F59E0B" opacity={0.85} />
        <Circle cx="78" cy="130" r="5" fill="#B91C1C" />
        <Circle cx="92" cy="144" r="6" fill="#2F6F4E" />
        <Circle cx="76" cy="148" r="4" fill="#78350F" />
      </G>
      {/* Center Spice Bowl */}
      <G>
        <Path
          d="M112 140H174C174 158 160 170 143 170C126 170 112 158 112 140Z"
          fill="#B45309"
        />
        <Path d="M118 140C124 122 162 122 168 140H118Z" fill="#DC2626" />
        <Circle cx="143" cy="126" r="4" fill="#FDE047" />
      </G>
      {/* Right Handmade Sweet Box */}
      <G>
        <Rect x="148" y="72" width="42" height="54" rx="10" fill="#FFFFFF" stroke="#2F6F4E" strokeWidth="3" />
        <Circle cx="169" cy="99" r="11" fill="#F59E0B" />
        <Circle cx="169" cy="99" r="5" fill="#FEF3C7" />
      </G>
      {/* Decorative stars */}
      <Circle cx="52" cy="64" r="5" fill="#B45309" opacity={0.4} />
      <Circle cx="192" cy="58" r="6" fill="#2F6F4E" opacity={0.4} />
    </Svg>
  );
}

/**
 * Slide 2: Support Local Home Creators (artisan stall + heart + sun).
 */
export function CreatorsIllustration({ size = 220 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      <Circle cx="120" cy="120" r="102" fill="#DCFCE7" />
      <Circle cx="120" cy="120" r="80" fill="#BBF7D0" opacity={0.55} />
      {/* Sun */}
      <Circle cx="178" cy="66" r="18" fill="#F59E0B" opacity={0.85} />
      {/* Home roof & creator stall */}
      <Path d="M48 112L120 62L192 112" stroke="#78350F" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <Rect x="62" y="112" width="116" height="68" rx="12" fill="#FFFFFF" stroke="#B45309" strokeWidth="3" />
      {/* Awning stripes */}
      <Path d="M62 112H178V128C178 134 170 136 164 132C158 136 148 136 142 132C136 136 126 136 120 132C114 136 104 136 98 132C92 136 82 136 76 132C70 136 62 134 62 128V112Z" fill="#B45309" />
      {/* Creator person silhouette */}
      <Circle cx="120" cy="146" r="12" fill="#92400E" />
      <Path d="M98 180C98 166 142 166 142 180" fill="#2F6F4E" />
      {/* Care Heart Badge */}
      <Circle cx="174" cy="158" r="22" fill="#B45309" />
      <Path
        d="M174 168C174 168 162 160 162 153C162 149 165 147 168 147C171 147 173 149 174 151C175 149 177 147 180 147C183 147 186 149 186 153C186 160 174 168 174 168Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
}

/**
 * Slide 3: Shop Handmade Products with Ease (phone + delivery parcel).
 */
export function EasyShopIllustration({ size = 220 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      <Circle cx="120" cy="120" r="102" fill="#FEF3C7" />
      <Ellipse cx="120" cy="190" rx="70" ry="12" fill="#D6D3D1" opacity={0.6} />
      {/* Android Phone */}
      <Rect x="72" y="42" width="96" height="148" rx="18" fill="#1C1917" />
      <Rect x="79" y="52" width="82" height="128" rx="12" fill="#FFFBEB" />
      <Rect x="108" y="46" width="24" height="4" rx="2" fill="#57534E" />
      {/* Product cards inside phone */}
      <Rect x="88" y="66" width="64" height="32" rx="8" fill="#FDE68A" />
      <Circle cx="103" cy="82" r="9" fill="#B45309" />
      <Rect x="118" y="76" width="26" height="5" rx="2.5" fill="#78350F" />
      <Rect x="118" y="85" width="18" height="4" rx="2" fill="#B45309" />
      {/* Order CTA inside phone */}
      <Rect x="88" y="108" width="64" height="24" rx="8" fill="#2F6F4E" />
      <Path d="M111 120L117 126L130 114" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Floating Parcel */}
      <Rect x="138" y="130" width="54" height="46" rx="10" fill="#B45309" stroke="#FFFFFF" strokeWidth="3" />
      <Path d="M138 148H192" stroke="#FDE68A" strokeWidth="4" />
      <Path d="M165 130V176" stroke="#FDE68A" strokeWidth="4" />
    </Svg>
  );
}
