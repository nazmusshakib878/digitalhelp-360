import { ImageResponse } from "next/og";
import { LOGO_ICON_DATA_URI } from "@/lib/logo-data";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <img src={LOGO_ICON_DATA_URI} alt="" width={512} height={512} />,
    { ...size },
  );
}
