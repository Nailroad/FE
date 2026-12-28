"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  adminEvents,
  adminMagazines,
  createEvent,
  createMagazine,
  deleteEvent,
  deleteMagazine,
  updateEvent,
  updateMagazine,
} from "@/apis/admin";
import { uploadImages } from "@/apis/images";
import {
  AdminConfirm,
  AdminHeader,
  AdminTabs,
  OutlineButton,
} from "@/components/admin/AdminControls";
import AdminImagePicker from "@/components/admin/AdminImagePicker";
import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import PhotoGrid from "@/components/owner/PhotoGrid";
import type { ShopPhoto } from "@/components/owner/shopInfo";
import { useAdminAction, useAdminQuery } from "@/hooks/useAdminQueries";
import type { AdminImage } from "@/types/adminManagement";

const FILTERS = [
  { value: "all", label: "전체" },
  { value: "visible", label: "공개" },
  { value: "hidden", label: "숨김" },
] as const;
const INPUT =
  "rounded-medium typo-body2-medium h-[46px] w-full border border-gray-300 px-3 focus:outline-none focus:border-primary-500";

export function ContentListScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const kind = params.get("kind") === "magazine" ? "magazine" : "banner";
  const [filter, setFilter] = useState<"all" | "visible" | "hidden">("all");
  const eventsQuery = useAdminQuery(["events"], adminEvents, kind === "banner");
  const magazinesQuery = useAdminQuery(["magazines"], adminMagazines, kind === "magazine");
  const query = kind === "banner" ? eventsQuery : magazinesQuery;
  const events = eventsQuery.data?.events ?? [];
  const magazines = magazinesQuery.data?.magazines ?? [];
  const items =
    kind === "banner"
      ? events.map((event) => ({
          id: event.eventId,
          title: event.title,
          src: event.imageUrl,
          visible: event.visible,
          date: event.startDate.slice(2) + "~" + event.endDate.slice(2),
        }))
      : magazines.map((magazine) => ({
          id: magazine.magazineId,
          title: magazine.title,
          src: magazine.images[0]?.imageUrl,
          visible: magazine.visible,
          date: magazine.createdAt.slice(2, 10),
        }));
  const shown = items.filter(
    (item) =>
      (!query.isError || item.id > 0) &&
      (kind === "magazine" || filter === "all" || item.visible === (filter === "visible")),
  );
  const label = kind === "banner" ? "배너" : "매거진";
  return (
    <main>
      <AdminHeader title="콘텐츠" />
      <AdminTabs
        items={[
          { value: "banner", label: "배너" },
          { value: "magazine", label: "매거진" },
        ]}
        value={kind}
        onChange={(value) => {
          setFilter("all");
          router.replace("/admin/content?kind=" + value);
        }}
      />
      <section className="px-medium flex flex-col gap-4 pt-4">
        {kind === "banner" && (
          <AdminTabs pills items={FILTERS} value={filter} onChange={setFilter} />
        )}
        <div className="flex items-center justify-between">
          <p className="typo-body2-medium text-gray-600">
            총 {shown.length}건 {shown.some((item) => item.id < 0) && "(예시)"}
          </p>
          <Link
            href={"/admin/content/" + kind + "/new"}
            className="typo-body2-semibold rounded-medium bg-primary-500 flex h-10 w-[126px] items-center justify-center text-white"
          >
            ＋ {label} 등록
          </Link>
        </div>
        {shown.map((item) => (
          <Link
            key={item.id}
            href={"/admin/content/" + kind + "/" + item.id}
            className="rounded-medium p-medium flex items-center gap-4 border border-gray-300"
          >
            <span
              className={
                "rounded-medium relative h-[98px] shrink-0 overflow-hidden bg-gray-100 " +
                (kind === "banner" ? "w-[52%]" : "w-[98px]")
              }
            >
              {item.src && (
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="170px"
                  className="object-cover"
                  unoptimized
                />
              )}
            </span>
            <span className="flex min-w-0 flex-col gap-1.5">
              <span
                className={
                  "typo-body2-medium " + (item.visible ? "text-primary-500" : "text-gray-500")
                }
              >
                {item.visible ? "공개" : "숨김"}
              </span>
              <span className="typo-body1-semibold break-words">{item.title}</span>
              {kind === "banner" && (
                <span className="typo-body2-medium text-gray-600">게시 기간</span>
              )}
              <span className="typo-body2-medium break-words text-gray-600">
                {item.date.replaceAll("-", ".")}
              </span>
            </span>
          </Link>
        ))}
        {query.isPending && <ContentNotice loading message="불러오는 중이에요." />}
        {query.isError && (
          <ContentNotice error message={query.error.message} onRetry={() => void query.refetch()} />
        )}
        {query.isSuccess && !shown.length && <ContentNotice message="등록된 콘텐츠가 없어요." />}
      </section>
    </main>
  );
}

type FormItem = {
  title: string;
  visible: boolean;
  src: string;
  details: AdminImage[];
  start: string;
  end: string;
  content: string;
  images: AdminImage[];
  createdAt: string;
};

function ContentForm({
  kind,
  id,
  item,
}: {
  kind: "banner" | "magazine";
  id: string;
  item: FormItem;
}) {
  const router = useRouter();
  const newItem = id === "new";
  const preview = !newItem && Number(id) < 0;
  const back = "/admin/content?kind=" + kind;
  const label = kind === "banner" ? "배너" : "매거진";
  const titleLabel = kind === "banner" ? "이벤트 제목" : "매거진 제목";
  const [editing, setEditing] = useState(newItem);
  const [title, setTitle] = useState(item.title);
  const [start, setStart] = useState(item.start);
  const [end, setEnd] = useState(item.end);
  const [content, setContent] = useState(item.content);
  const [banner, setBanner] = useState<File>();
  const [detail, setDetail] = useState<File>();
  const [photos, setPhotos] = useState<ShopPhoto[]>(
    item.images.map((image) => ({
      id: image.imageKey,
      src: image.imageUrl,
      imageKey: image.imageKey,
    })),
  );
  const photoUrls = useRef(new Set<string>());
  useEffect(() => {
    const urls = photoUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);
  const [action, setAction] = useState<"visibility" | "delete" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const save = useAdminAction(async (token, _: void) => {
    if (kind === "banner") {
      const files = [banner, detail].filter((file): file is File => !!file);
      const keys = await uploadImages({ accessToken: token, purpose: "EVENT", files });
      const imageKey = banner ? keys[0] : undefined;
      const detailImageKeys = detail
        ? [keys[banner ? 1 : 0], ...item.details.slice(1).map((image) => image.imageKey)]
        : undefined;
      if (newItem) {
        if (!imageKey || !detailImageKeys?.length)
          throw new Error("배너 이미지와 상세 이미지를 선택해 주세요.");
        return createEvent(token, {
          title: title.trim(),
          imageKey,
          detailImageKeys,
          startDate: start,
          endDate: end,
          visible: true,
          displayOrder: 0,
        });
      }
      return updateEvent(token, Number(id), {
        title: title.trim(),
        startDate: start,
        endDate: end,
        imageKey,
        detailImageKeys,
      });
    }
    const files = photos.flatMap((photo) => (photo.file ? [photo.file] : []));
    const uploaded = await uploadImages({ accessToken: token, purpose: "MAGAZINE", files });
    let next = 0;
    const imageKeys = photos.map((photo) => (photo.file ? uploaded[next++] : photo.imageKey!));
    const body = { title: title.trim(), content: content.trim(), imageKeys };
    return newItem ? createMagazine(token, body) : updateMagazine(token, Number(id), body);
  });
  const change = useAdminAction((token, type: "visibility" | "delete") =>
    kind === "banner"
      ? type === "delete"
        ? deleteEvent(token, Number(id))
        : updateEvent(token, Number(id), { visible: !item.visible })
      : type === "delete"
        ? deleteMagazine(token, Number(id))
        : updateMagazine(token, Number(id), { visible: !item.visible }),
  );
  const canSave =
    title.trim().length > 0 &&
    title.trim().length <= 100 &&
    (kind === "banner"
      ? !!(banner || item.src) &&
        !!(detail || item.details.length) &&
        !!start &&
        !!end &&
        start <= end
      : photos.length > 0 &&
        photos.length <= 10 &&
        content.trim().length > 0 &&
        content.trim().length <= 2000);
  return (
    <main className="flex flex-1 flex-col">
      <header className="px-medium flex h-14 items-center justify-between">
        <Link href={back} aria-label="이전 페이지">
          <NavArrowBackIcon />
        </Link>
        {!editing && (
          <button
            type="button"
            disabled={preview}
            onClick={() => {
              setEditing(true);
              setNotice(null);
            }}
            className="typo-body2-medium shrink-0 cursor-pointer text-gray-500"
          >
            수정하기
          </button>
        )}
      </header>
      <section className="px-medium flex flex-1 flex-col gap-4 pt-4 pb-8">
        <label className="typo-body2-medium flex flex-col gap-2">
          {titleLabel}
          {editing ? (
            <input
              value={title}
              maxLength={100}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={titleLabel + "을 입력해주세요"}
              className={INPUT}
            />
          ) : (
            <span className="typo-body1-semibold">{title}</span>
          )}
        </label>
        {kind === "banner" ? (
          <>
            <div className="typo-body2-medium flex flex-col gap-2">
              <p>배너 이미지</p>
              {editing ? (
                <AdminImagePicker
                  label="배너 이미지 선택"
                  initialUrl={item.src}
                  onChange={setBanner}
                />
              ) : (
                <div className="rounded-medium2 relative h-[200px] overflow-hidden bg-gray-100">
                  {item.src && (
                    <Image
                      src={item.src}
                      alt="배너 이미지"
                      fill
                      sizes="448px"
                      className="object-cover"
                      unoptimized
                    />
                  )}
                </div>
              )}
            </div>
            <div className="typo-body2-medium flex flex-col gap-2">
              <p>상세 이미지</p>
              {editing ? (
                <AdminImagePicker
                  label="상세 이미지 선택"
                  initialUrl={item.details[0]?.imageUrl}
                  onChange={setDetail}
                />
              ) : (
                item.details.map(({ imageUrl: src }, i) => (
                  <div
                    key={i}
                    className="rounded-medium2 relative h-[200px] overflow-hidden bg-gray-100"
                  >
                    <Image
                      src={src}
                      alt="상세 이미지"
                      fill
                      sizes="448px"
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ))
              )}
            </div>
            <div className="typo-body2-medium flex flex-col gap-2">
              <p>노출 기간</p>
              {editing ? (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    aria-label="시작일 선택"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    className={INPUT}
                  />
                  <input
                    type="date"
                    aria-label="종료일 선택"
                    value={end}
                    min={start}
                    onChange={(e) => setEnd(e.target.value)}
                    className={INPUT}
                  />
                </div>
              ) : (
                <p className="typo-body1-medium">
                  {start.replaceAll("-", ".")} ~ {end.replaceAll("-", ".")}
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="typo-body2-medium flex flex-col gap-2">
              <p>매거진 이미지</p>
              {editing ? (
                <PhotoGrid
                  label="매거진 이미지"
                  photos={photos}
                  onAdd={(files) => {
                    if (photos.length + files.length > 10) {
                      setNotice("사진은 최대 10장까지 등록할 수 있어요.");
                      return;
                    }
                    setNotice(null);
                    const added = files.map((file) => {
                      const src = URL.createObjectURL(file);
                      photoUrls.current.add(src);
                      return { id: crypto.randomUUID(), src, file };
                    });
                    setPhotos((old) => [...old, ...added]);
                  }}
                  onRemove={(id) => {
                    const photo = photos.find((p) => p.id === id);
                    if (photo?.file) {
                      URL.revokeObjectURL(photo.src);
                      photoUrls.current.delete(photo.src);
                    }
                    setPhotos((old) => old.filter((p) => p.id !== id));
                  }}
                  onReorder={setPhotos}
                />
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {photos.map((photo) => (
                    <span
                      key={photo.id}
                      className="rounded-medium relative aspect-square overflow-hidden bg-gray-100"
                    >
                      <Image
                        src={photo.src}
                        alt="매거진 이미지"
                        fill
                        sizes="100px"
                        className="object-cover"
                        unoptimized
                      />
                    </span>
                  ))}
                </div>
              )}
            </div>
            <label className="typo-body2-medium flex flex-col gap-2">
              본문
              {editing ? (
                <textarea
                  value={content}
                  maxLength={2000}
                  onChange={(e) => setContent(e.target.value)}
                  className="rounded-medium min-h-[104px] resize-y border border-gray-300 p-4"
                  placeholder="본문을 입력해주세요"
                />
              ) : (
                <span className="whitespace-pre-wrap">{content}</span>
              )}
            </label>
            {!newItem && (
              <div className="typo-body2-medium flex flex-col gap-2">
                <p>등록일</p>
                <p className="typo-body1-medium">{item.createdAt.replaceAll("-", ".")}</p>
              </div>
            )}
          </>
        )}
        {(notice || save.isError) && (
          <p role="status" className="typo-body2-medium text-gray-600">
            {notice ?? save.error?.message}
          </p>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-6">
          {editing ? (
            <Button
              disabled={!canSave}
              loading={save.isPending}
              onClick={() => save.mutate(undefined, { onSuccess: () => router.replace(back) })}
              className="cursor-pointer"
            >
              {newItem ? "등록하기" : "수정 내용 저장"}
            </Button>
          ) : (
            <>
              <OutlineButton
                disabled={preview}
                onClick={() => {
                  change.reset();
                  setAction("visibility");
                  setNotice(null);
                }}
              >
                {item.visible ? "숨김 처리" : "공개 처리"}
              </OutlineButton>
              <OutlineButton
                danger
                disabled={preview}
                onClick={() => {
                  change.reset();
                  setAction("delete");
                  setNotice(null);
                }}
              >
                {label} 삭제
              </OutlineButton>
            </>
          )}
        </div>
      </section>
      {action && (
        <AdminConfirm
          title={
            action === "delete" ? label + " 삭제하시겠습니까?" : "공개 상태를 변경하시겠습니까?"
          }
          label={action === "delete" ? "삭제" : "확인"}
          onClose={() => {
            setAction(null);
            setNotice(null);
          }}
          onConfirm={() =>
            change.mutate(action, {
              onSuccess: () => {
                setAction(null);
                if (action === "delete") router.replace(back);
              },
            })
          }
          loading={change.isPending}
          notice={change.error?.message}
        />
      )}
    </main>
  );
}

export function ContentDetailScreen() {
  const { kind, id } = useParams<{ kind: string; id: string }>();
  const eventsQuery = useAdminQuery(["events"], adminEvents, kind === "banner" && id !== "new");
  const magazinesQuery = useAdminQuery(
    ["magazines"],
    adminMagazines,
    kind === "magazine" && id !== "new",
  );
  const query = kind === "banner" ? eventsQuery : magazinesQuery;
  if (kind !== "banner" && kind !== "magazine")
    return <ContentNotice error message="콘텐츠를 찾을 수 없어요." />;
  if (id !== "new" && query.isPending) return <ContentNotice loading message="불러오는 중이에요." />;
  if (id !== "new" && query.isError)
    return (
      <ContentNotice error message={query.error.message} onRetry={() => void query.refetch()} />
    );
  const events = eventsQuery.data?.events ?? [];
  const magazines = magazinesQuery.data?.magazines ?? [];
  const event = kind === "banner" ? events.find((item) => item.eventId === Number(id)) : undefined;
  const magazine =
    kind === "magazine" ? magazines.find((item) => item.magazineId === Number(id)) : undefined;
  if (id !== "new" && !event && !magazine)
    return (
      <main>
        <AdminHeader back="/admin/content" />
        <ContentNotice error message="콘텐츠를 찾을 수 없어요." />
      </main>
    );
  const item: FormItem = {
    title: event?.title ?? magazine?.title ?? "",
    visible: event?.visible ?? magazine?.visible ?? true,
    src: event?.imageUrl ?? "",
    details: event?.detailImages ?? [],
    start: event?.startDate ?? "",
    end: event?.endDate ?? "",
    content: magazine?.content ?? "",
    images: magazine?.images ?? [],
    createdAt: magazine?.createdAt ?? "",
  };
  return <ContentForm key={kind + id} kind={kind} id={id} item={item} />;
}
