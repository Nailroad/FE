/*
 * 사장님 페이지 - 디자이너 정보 등록 (8447) · 디자이너 정보 수정
 * 화면 전체 - 상단 + 프로필 사진 / 이름 / 소개글 / 특기 + 하단 확인 버튼
 */
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import defaultPhoto from "@/assets/images/default_photo.png";
import Button from "@/components/common/Button";
import TopBar from "@/components/common/TopBar";
import CameraFillIcon from "@/components/icons/CameraFillIcon";
import CloseIcon from "@/components/icons/CloseIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import MyDialog from "@/components/my/MyDialog";
import type { ShopDesigner } from "@/components/owner/shopInfo";
import BottomActionBar from "@/components/quote/BottomActionBar";

const INTRO_MAX = 50;

const FIELD =
  "rounded-medium typo-body2-medium p-small2 w-full min-w-0 border border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 focus:outline-none";

type DesignerFormProps = {
  title: string;
  /** 수정할 때 기존 정보 (없으면 새로 등록) */
  initialValue?: ShopDesigner;
  /** 확인 누르면 호출 (저장 위치는 쓰는 쪽에서: 등록 단계 / 샵 수정) */
  onSubmit: (designer: ShopDesigner) => Promise<void>;
  onDelete?: () => Promise<void>;
  saving?: boolean;
  error?: string;
};

/**
 * 디자이너 정보 등록
 * - 확인 버튼: 이름 있으면 활성 (사진·소개글·특기는 선택)
 * - 특기: 추가 버튼 또는 Enter로 칩 추가, X로 삭제
 */
export default function DesignerForm({
  title,
  initialValue,
  onSubmit,
  onDelete,
  saving = false,
  error,
}: DesignerFormProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [photo, setPhoto] = useState(initialValue?.photo);
  const [name, setName] = useState(initialValue?.name ?? "");
  const [intro, setIntro] = useState(initialValue?.intro ?? "");
  const [specialty, setSpecialty] = useState("");
  const [specialties, setSpecialties] = useState(initialValue?.specialties ?? []);

  const changePhoto = (file: File) => {
    // 기존 사진은 수정 취소(뒤로가기)하면 다시 써야 해서 남겨둠
    if (photo?.file && photo !== initialValue?.photo) URL.revokeObjectURL(photo.src);
    setPhoto({ id: crypto.randomUUID(), src: URL.createObjectURL(file), file });
  };

  const addSpecialty = () => {
    const text = specialty.trim();
    if (!text) return;
    if (!specialties.includes(text)) setSpecialties([...specialties, text]);
    setSpecialty("");
  };

  const handleSubmit = () => {
    if (saving) return;
    void onSubmit({
      id: initialValue?.id ?? crypto.randomUUID(),
      name: name.trim(),
      photo,
      intro,
      specialties,
    }).catch(() => undefined);
  };

  return (
    <main className="bg-gray-0 flex w-full min-w-0 flex-1 flex-col">
      <TopBar
        title={title}
        left={
          <button
            type="button"
            aria-label="이전 페이지"
            disabled={saving}
            onClick={() => router.back()}
            className="cursor-pointer text-gray-900"
          >
            <NavArrowBackIcon />
          </button>
        }
        right={
          onDelete && (
            <button
              type="button"
              disabled={saving}
              onClick={() => setConfirmDelete(true)}
              className="typo-body2-medium text-primary-500 cursor-pointer"
            >
              삭제
            </button>
          )
        }
      />

      <fieldset disabled={saving} className="p-medium gap-large flex w-full min-w-0 flex-col">
        {/* 프로필 사진 */}
        <div className="py-medium flex justify-center">
          <button
            type="button"
            aria-label="프로필 사진 선택"
            onClick={() => fileRef.current?.click()}
            className="relative size-24 cursor-pointer"
          >
            <Image
              src={photo?.src ?? defaultPhoto}
              alt=""
              fill
              sizes="96px"
              className="rounded-medium2 object-cover"
              unoptimized={!!photo}
            />
            <span className="absolute -right-2.5 -bottom-2.5 flex size-9 items-center justify-center rounded-full bg-[#ed5564] text-white">
              <CameraFillIcon />
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) changePhoto(file);
              e.target.value = "";
            }}
          />
        </div>

        <div className="gap-medium flex flex-col">
          <label htmlFor="designer-name" className="typo-body1-semibold text-gray-900">
            이름
          </label>
          <input
            id="designer-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={255}
            placeholder="이름을 입력해주세요"
            className={FIELD}
          />
        </div>

        <div className="gap-medium flex flex-col">
          <label htmlFor="designer-intro" className="typo-body1-semibold text-gray-900">
            소개글
          </label>
          <div className="gap-small flex flex-col items-end">
            <textarea
              id="designer-intro"
              value={intro}
              onChange={(e) => setIntro(e.target.value.slice(0, INTRO_MAX))}
              placeholder="디자이너를 소개해주세요"
              className={`${FIELD} p-medium h-[104px] resize-none`}
            />
            <span className="typo-caption1-medium text-gray-500">
              {intro.length}/{INTRO_MAX}
            </span>
          </div>
        </div>

        <div className="gap-medium flex flex-col">
          <label htmlFor="designer-specialty" className="typo-body1-semibold text-gray-900">
            특기
          </label>
          <div className={`${FIELD} gap-medium flex items-center`}>
            <input
              id="designer-specialty"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              onKeyDown={(e) => {
                // 한글 조합 중 Enter는 무시 (마지막 글자 중복 방지)
                if (e.key === "Enter" && !e.nativeEvent.isComposing) addSpecialty();
              }}
              maxLength={255}
              placeholder="특기를 입력해주세요"
              className="w-0 min-w-0 flex-1 bg-transparent placeholder:text-gray-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={addSpecialty}
              className="shrink-0 cursor-pointer text-gray-900"
            >
              추가
            </button>
          </div>
          {specialties.length > 0 && (
            <ul className="gap-medium flex flex-wrap">
              {specialties.map((item) => (
                <li
                  key={item}
                  className="rounded-small gap-small typo-body2-semibold flex max-w-full min-w-0 items-center bg-gray-100 px-2 py-1 text-gray-900"
                >
                  <span className="min-w-0 break-all">{item}</span>
                  <button
                    type="button"
                    aria-label={`${item} 삭제`}
                    onClick={() => setSpecialties(specialties.filter((s) => s !== item))}
                    className="flex size-5 shrink-0 cursor-pointer items-center justify-center text-gray-600"
                  >
                    <CloseIcon size={10} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </fieldset>

      <BottomActionBar>
        {!confirmDelete && error && (
          <p role="alert" className="typo-body2-medium text-red-500">
            {error}
          </p>
        )}
        <Button loading={saving} disabled={!name.trim()} onClick={handleSubmit}>
          확인
        </Button>
      </BottomActionBar>
      {confirmDelete && onDelete && (
        <MyDialog
          label="디자이너 삭제"
          onDismiss={() => {
            if (!saving) setConfirmDelete(false);
          }}
        >
          <div className="p-medium gap-large flex flex-col">
            <h2 className="typo-heading2-semibold text-center">디자이너를 삭제하시겠어요?</h2>
            {error && (
              <p role="alert" className="typo-body2-medium text-red-500">
                {error}
              </p>
            )}
            <div className="gap-medium flex">
              <Button
                className="flex-1 bg-gray-100! text-gray-900!"
                disabled={saving}
                onClick={() => setConfirmDelete(false)}
              >
                취소
              </Button>
              <Button
                className="flex-1"
                loading={saving}
                onClick={() => void onDelete().catch(() => undefined)}
              >
                삭제
              </Button>
            </div>
          </div>
        </MyDialog>
      )}
    </main>
  );
}
