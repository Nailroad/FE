import Link from "next/link";

import CheckCircleIcon from "@/components/icons/CheckCircleIcon";
import ClockIcon from "@/components/icons/ClockIcon";
import DocumentIcon from "@/components/icons/DocumentIcon";
import GroupIcon from "@/components/icons/GroupIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import PictureAlbumIcon from "@/components/icons/PictureAlbumIcon";
import ShopIcon from "@/components/icons/ShopIcon";
import WalletIcon from "@/components/icons/WalletIcon";
import type { OwnerShopResponse } from "@/types/shop";

type OwnerShopState =
  | { status: "pending" }
  | { status: "approved" }
  | { status: "registering"; completedSteps: 1 | 2 | 3 }
  | { status: "registered" };

const REGISTRATION_ROUTES = {
  basic: "/my/shop/register/basic",
  price: "/my/shop/register/price",
  design: "/my/shop/register/design",
  designer: "/my/shop/register/designer",
};

const NEXT_REGISTRATION_ROUTE = {
  1: REGISTRATION_ROUTES.price,
  2: REGISTRATION_ROUTES.design,
  3: REGISTRATION_ROUTES.designer,
};

const MANAGEMENT_ITEMS = [
  {
    label: "기본 정보",
    description: "영업시간, 연락처, 매장 소개",
    href: "/my/shop/edit/basic",
    Icon: ShopIcon,
  },
  {
    label: "가격 정보",
    description: "시술 메뉴 및 가격",
    href: "/my/shop/edit/price",
    Icon: WalletIcon,
  },
  {
    label: "디자인",
    description: "포트폴리오 수정 및 추가",
    href: "/my/shop/edit/design",
    Icon: PictureAlbumIcon,
  },
  {
    label: "디자이너",
    description: "소속 디자이너 정보",
    href: "/my/shop/edit/designer",
    Icon: GroupIcon,
  },
];

const STATUS_CARDS = {
  pending: {
    title: "샵 승인 심사중이에요",
    description: "승인이 완료되면 알려드릴게요",
    action: "신청 정보 확인",
    Icon: ClockIcon,
    iconSize: 18,
  },
  approved: {
    title: "샵 승인이 완료됐어요",
    description: "샵 정보를 등록하고 고객을 만나보세요",
    action: "샵 정보 등록하기",
    Icon: CheckCircleIcon,
    iconSize: 20,
  },
  registering: {
    title: "샵 정보 등록을 완료해 주세요",
    description: "남은 정보를 등록하고 고객을 만나보세요",
    action: "이어서 등록하기",
    Icon: DocumentIcon,
    iconSize: 20,
  },
};

const TOTAL_STEPS = Object.keys(REGISTRATION_ROUTES).length;

function getOwnerShopState(shop: OwnerShopResponse): OwnerShopState | undefined {
  if (shop.approvalStatus === "PENDING") return { status: "pending" };
  if (shop.approvalStatus !== "APPROVED") return undefined;
  switch (shop.completedSteps) {
    case 0:
      return { status: "approved" };
    case 1:
    case 2:
    case 3:
      return { status: "registering", completedSteps: shop.completedSteps };
    case 4:
      return { status: "registered" };
  }
}

export default function OwnerMyContent({ shop }: { shop: OwnerShopResponse }) {
  const state = getOwnerShopState(shop);
  if (!state) {
    return (
      <div role="status" className="typo-body2-medium flex flex-col gap-2 text-gray-600">
        <p>
          {shop.approvalStatus === "REJECTED"
            ? "샵 입점 신청이 반려되었어요."
            : shop.approvalStatus === "NEEDS_REVISION"
              ? "샵 신청 정보의 수정이 필요해요."
              : "샵 등록 상태를 확인할 수 없어요."}
        </p>
        {shop.rejectReason && <p>{shop.rejectReason}</p>}
      </div>
    );
  }
  if (state.status === "registered") {
    return (
      <nav aria-label="샵 관리 메뉴" className="pt-2">
        {MANAGEMENT_ITEMS.map(({ label, description, href, Icon }) => (
          <Link
            key={href}
            href={href}
            className="rounded-small flex items-center gap-4 py-3 pl-3 hover:bg-gray-100"
          >
            <Icon className="shrink-0" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="typo-body2-medium">{label}</span>
              <span className="typo-caption1-medium text-gray-600">{description}</span>
            </span>
            <NavArrowBackIcon size={16} className="mx-1 shrink-0 rotate-180" />
          </Link>
        ))}
      </nav>
    );
  }

  const { title, description, action, Icon, iconSize } = STATUS_CARDS[state.status];
  const pending = state.status === "pending";
  const registering = state.status === "registering";
  const href = registering
    ? NEXT_REGISTRATION_ROUTE[state.completedSteps]
    : pending
      ? "/my/shop/application"
      : "/my/shop/register";

  return (
    <section
      aria-labelledby="shop-status-heading"
      className="rounded-medium2 flex flex-col gap-3 border border-gray-300 p-3.5"
    >
      <div className="flex flex-col gap-2">
        <span
          className={`grid size-5 place-items-center ${pending ? "text-gray-600" : "text-[#ed5564]"}`}
        >
          <Icon size={iconSize} />
        </span>
        <div className="flex flex-col gap-1">
          <h2 id="shop-status-heading" className="typo-body1-bold">
            {title}
          </h2>
          <p className="typo-body2-medium text-gray-600">{description}</p>
        </div>
      </div>
      {registering && (
        <div
          role="progressbar"
          aria-label="샵 정보 등록 진행률"
          aria-valuemin={0}
          aria-valuemax={TOTAL_STEPS}
          aria-valuenow={state.completedSteps}
          className="flex flex-col gap-1"
        >
          <span className="typo-body2-medium text-right text-gray-400">
            {state.completedSteps}/{TOTAL_STEPS}
          </span>
          <div className="flex gap-0.5">
            {Object.keys(REGISTRATION_ROUTES).map((step, index) => (
              <span
                key={step}
                className={`h-1 flex-1 rounded-full ${index < state.completedSteps ? "bg-[#ed5564]" : "bg-gray-200"}`}
              />
            ))}
          </div>
        </div>
      )}
      <Link
        href={href}
        className={`rounded-medium2 typo-body2-semibold flex h-[46px] items-center justify-center px-2.5 ${
          registering ? "mt-1" : ""
        }${pending ? "bg-gray-100 hover:bg-gray-200" : "text-gray-0 hover:bg-primary-600 bg-[#ed5564]"}`}
      >
        {action}
      </Link>
    </section>
  );
}
