import { ImageResponse } from "next/og";
import { LOGO_DATA_URI } from "@/lib/logo-data";

export const alt = "Digital Help 360 logo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#06213e",
        }}
      >
        <img src={LOGO_DATA_URI} alt="" width={630} height={630} />
      </div>
    ),
    { ...size },
  );
}
