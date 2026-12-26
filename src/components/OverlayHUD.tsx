import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import syncData from "../data/sync.json";

const { fontFamily } = loadFont("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
});

export const OverlayHUD: React.FC<{ t: number }> = ({ t }) => {
  const { beats, subtitles } = syncData;

  // "MINUTE 1" top-center chamfered dark-navy + gold accent HUD (exact reference 00:24 style)
  const bannerIn = interpolate(t, [beats.minuteBannerStart, beats.minuteBannerStart + 0.22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bannerOut = interpolate(t, [beats.minuteBannerEnd - 0.25, beats.minuteBannerEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bannerOpacity = Math.min(bannerIn, bannerOut);
  const bannerY = interpolate(bannerIn, [0, 1], [-18, 0]);

  const activeSub = subtitles.find((s) => t >= s.start && t <= s.end);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily }}>
      {/* Top-Center Chamfered Gold HUD Banner */}
      {bannerOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 204,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 18,
            opacity: bannerOpacity,
            transform: `translateY(${bannerY}px)`,
          }}
        >
          <div
            style={{
              width: 96,
              height: 4,
              background: "linear-gradient(90deg, rgba(242,202,99,0), #f2ca63)",
              boxShadow: "0 0 12px rgba(242,202,99,0.55)",
            }}
          />
          <div
            style={{
              background: "rgba(15, 19, 30, 0.90)",
              border: "3px solid #e6bc55",
              padding: "14px 44px",
              clipPath:
                "polygon(18px 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 18px 100%, 0 50%)",
              boxShadow: "0 10px 28px rgba(0, 0, 0, 0.65)",
            }}
          >
            <span
              style={{
                color: "#ffffff",
                fontSize: 44,
                fontWeight: 900,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                textShadow: "0 2px 10px rgba(0,0,0,0.8)",
              }}
            >
              MINUTE 1
            </span>
          </div>
          <div
            style={{
              width: 96,
              height: 4,
              background: "linear-gradient(270deg, rgba(242,202,99,0), #f2ca63)",
              boxShadow: "0 0 12px rgba(242,202,99,0.55)",
            }}
          />
        </div>
      )}

      {/* Lower-Third Lowercase Stroked Subtitles */}
      {activeSub && (
        <div
          style={{
            position: "absolute",
            top: "72.5%",
            left: 54,
            right: 54,
            display: "flex",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <span
            style={{
              color: "#ffffff",
              fontSize: 74,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.015em",
              WebkitTextStroke: "16px #07080c",
              paintOrder: "stroke fill",
              filter: "drop-shadow(0px 7px 14px rgba(0,0,0,0.82))",
            }}
          >
            {activeSub.text}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
