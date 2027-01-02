import NotificationLink from "@/components/common/NotificationLink";

export default function DesignHeader() {
  return (
    <header className="flex h-14 w-full items-center justify-between px-4">
      <h1 className="typo-heading1-bold self-start pt-[18px] text-gray-900">디자인</h1>
      {/* 설정은 마이페이지와 겹쳐서 뺌 (UT 의견) */}
      <div className="gap-medium flex items-center text-gray-900">
        <NotificationLink />
      </div>
    </header>
  );
}
