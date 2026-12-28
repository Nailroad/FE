import type { StaticImageData } from "next/image";

import auroraNail from "@/assets/images/onboarding/AURORA_NAIL.webp";
import kitschNail from "@/assets/images/onboarding/KITSCH_NAIL.webp";
import metallicNail from "@/assets/images/onboarding/METALLIC_NAIL.webp";
import mutedNail from "@/assets/images/onboarding/MUTED_NAIL.webp";
import simpleNail from "@/assets/images/onboarding/SIMPLE_NAIL.webp";
import softNail from "@/assets/images/onboarding/SOFT_NAIL.webp";
import threeDNail from "@/assets/images/onboarding/THREE_D_NAIL.webp";
import vividNail from "@/assets/images/onboarding/VIVID_NAIL.webp";
import watercolorNail from "@/assets/images/onboarding/WATERCOLOR_NAIL.webp";

type PreferenceDesign = {
  code: string;
  label: string;
  height: number;
  image: StaticImageData;
};

export const PREFERENCE_DESIGN_COLUMNS: PreferenceDesign[][] = [
  [
    { code: "SIMPLE_NAIL", label: "#심플", height: 206, image: simpleNail },
    { code: "KITSCH_NAIL", label: "#키치", height: 206, image: kitschNail },
    { code: "THREE_D_NAIL", label: "#3d", height: 176, image: threeDNail },
    { code: "AURORA_NAIL", label: "#오로라", height: 176, image: auroraNail },
    { code: "VIVID_NAIL", label: "#비비드", height: 176, image: vividNail },
  ],
  [
    { code: "SOFT_NAIL", label: "#여리여리", height: 176, image: softNail },
    { code: "MUTED_NAIL", label: "#뮤트", height: 112, image: mutedNail },
    { code: "METALLIC_NAIL", label: "#쇠맛", height: 112, image: metallicNail },
    { code: "WATERCOLOR_NAIL", label: "#수채화", height: 206, image: watercolorNail },
  ],
];
