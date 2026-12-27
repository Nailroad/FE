import type { StaticImageData } from "next/image";

type PreferenceDesign = {
  code: string;
  label: string;
  height: number;
  image?: StaticImageData;
};

// 취향별 대표 이미지 수령 후 image에 연결
export const PREFERENCE_DESIGN_COLUMNS: PreferenceDesign[][] = [
  [
    { code: "SIMPLE_NAIL", label: "#심플", height: 206 },
    { code: "KITSCH_NAIL", label: "#키치", height: 206 },
    { code: "THREE_D_NAIL", label: "#3d", height: 176 },
    { code: "AURORA_NAIL", label: "#오로라", height: 176 },
    { code: "VIVID_NAIL", label: "#비비드", height: 176 },
  ],
  [
    { code: "SOFT_NAIL", label: "#여리여리", height: 176 },
    { code: "MUTED_NAIL", label: "#뮤트", height: 112 },
    { code: "METALLIC_NAIL", label: "#쇠맛", height: 112 },
    { code: "WATERCOLOR_NAIL", label: "#수채화", height: 206 },
  ],
];
