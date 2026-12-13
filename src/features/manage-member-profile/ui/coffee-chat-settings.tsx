"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { captureAnalytics } from "@/shared/lib/analytics";
import Image from "next/image";
import type { MemberResearchProfile } from "@/entities/member";
import { useLoginRequiredRedirect } from "@/shared/lib/auth/login-required";
import { Button, Dialog, Toggle } from "@/shared/ui";

export type CoffeeContact = {
  contactType: "EMAIL" | "KAKAO_TALK";
  contactValue: string;
};
export type CoffeeChatSettingsProps = {
  research: MemberResearchProfile;
  onSaveContact?: (contact: CoffeeContact | null) => Promise<void>;
  mockContacts?: CoffeeContact[];
};

export function CoffeeChatSettings({
  research,
  onSaveContact,
  mockContacts,
}: CoffeeChatSettingsProps) {
  const router = useRouter();
  const redirectToLogin = useLoginRequiredRedirect();
  const [contacts, setContacts] = useState<CoffeeContact[]>(
    mockContacts ??
      (research.coffeeChat
        ? [research.coffeeChat]
        : [{ contactType: "KAKAO_TALK", contactValue: "" }]),
  );
  const [published, setPublished] = useState(research.coffeeChatPublic);
  const [dirty, setDirty] = useState(false),
    [pending, setPending] = useState(false),
    [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const busy = useRef(false);
  async function save(remove = false) {
    if (busy.current) return;
    const contact = contacts[0];
    if (
      !remove &&
      (!contact?.contactValue.trim() ||
        (contact.contactType === "EMAIL"
          ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.contactValue)
          : !/^https:\/\/open\.kakao\.com\/[^\s]+$/.test(contact.contactValue)))
    ) {
      setError("이메일 또는 카카오 오픈채팅 주소를 확인해주세요.");
      return;
    }
    busy.current = true;
    setPending(true);
    setError("");
    try {
      if (onSaveContact) await onSaveContact(remove ? null : contact);
      else {
        const response = await fetch("/api/member/coffee-chat", {
          method: remove ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          ...(!remove ? { body: JSON.stringify(contact) } : {}),
        });
        const body = await response.json();
        if (response.status === 401) redirectToLogin();
        if (!response.ok)
          throw new Error(body.message || "연락처를 저장하지 못했어요.");
        router.refresh();
      }
      setPublished(!remove);
      setDirty(false);
      setConfirmRemove(false);
      if (remove)
        setContacts([{ contactType: "KAKAO_TALK", contactValue: "" }]);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "연락처를 저장하지 못했어요.",
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return (
    <section className="min-w-0 flex-1 rounded-xl bg-bg-default px-5 py-3 shadow-[0_2px_4px_var(--color-opacity-black-10)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[length:var(--font-size-headline2)] font-semibold leading-[1.4] tracking-[-0.01em] text-text-default md:text-base md:leading-normal md:tracking-normal md:text-text-subtle">
          커피챗 공개
        </h2>
        <Toggle
          aria-label="커피챗 공개"
          checked={published}
          disabled={pending}
          onChange={(event) => {
            captureAnalytics("click_my_page_my_lab_coffeechat_visibility", {
              visible: event.target.checked,
              contact_type: contacts[0]?.contactType ?? null,
            });
            if (!event.target.checked) setConfirmRemove(true);
            else void save();
          }}
        >
          {null}
        </Toggle>
      </div>
      <form
        className="mt-[30px] flex flex-col gap-[10px] md:gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        {contacts.map((contact, index) => (
          <div
            key={index}
            className="flex h-11 min-w-0 items-center gap-2 rounded-xl border border-border-primary pl-4 pr-3 md:px-3"
          >
            <input
              aria-label={`커피챗 연락처 ${index + 1}`}
              type="text"
              value={contact.contactValue}
              placeholder="이메일 또는 오픈채팅 URL"
              disabled={pending}
              className="min-w-0 flex-1 truncate text-[13px] font-bold text-text-default outline-none focus-visible:ring-2 focus-visible:ring-border-primary md:text-sm md:font-normal"
              onChange={(event) => {
                const value = event.target.value;
                setContacts((items) =>
                  items.map((item, i) =>
                    i === index
                      ? {
                          contactValue: value,
                          contactType: value.startsWith("http")
                            ? "KAKAO_TALK"
                            : "EMAIL",
                        }
                      : item,
                  ),
                );
                setDirty(true);
              }}
            />
            {(mockContacts ? index > 0 : published) ? (
              <button
                type="button"
                aria-label={`연락처 ${index + 1} 삭제`}
                disabled={pending}
                className="shrink-0 text-text-primary focus-visible:outline-2 focus-visible:outline-border-primary"
                onClick={() => {
                  if (mockContacts && index > 0)
                    setContacts((items) => items.filter((_, i) => i !== index));
                  else if (published) setConfirmRemove(true);
                  else
                    setContacts([
                      { contactType: "KAKAO_TALK", contactValue: "" },
                    ]);
                }}
              >
                <Image
                  alt=""
                  src="/icons/mypage/close.svg"
                  width={16}
                  height={16}
                />
              </button>
            ) : null}
          </div>
        ))}
        {mockContacts ? (
          <button
            type="button"
            aria-label="연락처 추가"
            className="flex h-[42px] cursor-pointer items-center justify-center rounded-xl bg-bg-neutral focus-visible:outline-2 focus-visible:outline-border-primary"
            onClick={() =>
              setContacts((items) => [
                ...items,
                { contactType: "EMAIL", contactValue: "" },
              ])
            }
          >
            <Image
              alt=""
              className="size-[18px] md:size-4"
              src="/icons/mypage/plus.svg"
              width={18}
              height={18}
            />
          </button>
        ) : null}
        {dirty ? (
          <Button type="submit" size="sm" isLoading={pending}>
            저장
          </Button>
        ) : null}
        {error ? (
          <p role="alert" className="text-xs text-text-error">
            {error}
          </p>
        ) : null}
      </form>
      <Dialog
        isOpen={confirmRemove}
        onClose={() => {
          if (!pending) setConfirmRemove(false);
        }}
        title="커피챗 공개를 중단할까요?"
        variant="confirmation"
      >
        <p className="my-3 text-center text-[length:var(--font-size-caption1)] leading-[1.5] text-text-subtle md:text-sm">
          공개된 연락처가 삭제돼요.
          <br />
          다시 공개하려면 연락처를 입력해주세요.
        </p>
        <div className="flex gap-3">
          <Button
            autoFocus
            className="!h-8 flex-1 !text-[length:var(--font-size-body3)]"
            variant="tertiary"
            size="sm"
            disabled={pending}
            onClick={() => setConfirmRemove(false)}
          >
            취소
          </Button>
          <Button
            className="!h-8 flex-1 !text-[length:var(--font-size-body3)]"
            size="sm"
            isLoading={pending}
            onClick={() => void save(true)}
          >
            공개 중단
          </Button>
        </div>
        {error ? (
          <p role="alert" className="mt-3 text-center text-xs text-text-error">
            {error}
          </p>
        ) : null}
      </Dialog>
    </section>
  );
}
