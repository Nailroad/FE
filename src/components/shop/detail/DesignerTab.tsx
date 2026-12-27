/*
 * 샵 상세 - 디자이너 탭 (보기 전용 카드)
 */

import Image from "next/image";

import defaultPhoto from "@/assets/images/default_photo.png";
import type { ShopDetail } from "@/types/shop";

export default function DesignerTab({ shop }: { shop: ShopDetail }) {
  if (shop.designers.length === 0) {
    return (
      <p className="typo-body2-medium px-medium pt-medium text-gray-600">등록된 디자이너가 없어요.</p>
    );
  }

  return (
    <ul className="gap-medium2 px-medium pt-medium flex flex-col">
      {shop.designers.map((designer) => (
        <li
          key={designer.designerId}
          className="rounded-medium2 p-medium gap-medium2 flex items-center border border-gray-300 bg-white"
        >
          <span className="rounded-medium relative size-24 shrink-0 overflow-hidden">
            <Image
              src={designer.profileImageUrl ?? defaultPhoto}
              alt=""
              fill
              sizes="96px"
              className="object-cover"
              unoptimized={!!designer.profileImageUrl}
            />
          </span>
          <div className="gap-medium flex min-w-0 flex-1 flex-col">
            <div className="gap-small flex flex-col">
              <p className="typo-body1-semibold truncate text-gray-900">{designer.name}</p>
              {designer.description && (
                <p className="typo-caption1-medium line-clamp-2 break-all text-gray-600">
                  {designer.description}
                </p>
              )}
            </div>
            {designer.specialties.length > 0 && (
              <ul className="gap-small flex flex-wrap">
                {designer.specialties.map((item) => (
                  <li
                    key={item}
                    className="rounded-small typo-caption1-semibold bg-gray-100 px-2 py-1 text-gray-900"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
