import { useId, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import {
  COVER_LETTER_LIMITS,
  createTemplate,
  today,
  type CoverLetter,
} from "@/utils/cover-letter";

const fieldClass =
  "w-full min-w-0 rounded-lg border border-line bg-elevated px-3 py-2 text-sm leading-[1.5] text-primary outline-none transition-colors duration-150 placeholder:text-tertiary focus:border-tertiary";
const hintClass = "text-xs text-tertiary";
const textButtonClass =
  "text-xs font-medium text-tertiary transition-colors duration-150 hover:text-primary";

function Field({
  id,
  label,
  extra,
  children,
}: {
  id: string;
  label: string;
  /** 이름 오른쪽에 붙는 버튼·글자 수 등 */
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-xs font-medium text-secondary">
          {label}
        </label>
        {extra}
      </div>
      {children}
    </div>
  );
}

export default function CoverLetterForm({
  lang,
  letter,
  onChange,
}: {
  lang: Locale;
  letter: CoverLetter;
  onChange: (letter: CoverLetter) => void;
}) {
  const id = useId();
  const dict = getDictionary(lang);

  const update = (patch: Partial<CoverLetter>) =>
    onChange({ ...letter, ...patch });

  const reset = () => {
    if (window.confirm(dict.resetConfirm)) onChange(createTemplate(lang));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 제목("커버레터")은 상단 내비게이션에 있음 */}
      <p className="text-xs leading-[1.5] text-tertiary">{dict.autosave}</p>

      <Field
        id={`${id}-name`}
        label={dict.name}
        extra={<span className={hintClass}>{dict.nameHint}</span>}
      >
        <input
          id={`${id}-name`}
          value={letter.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder={dict.namePlaceholder}
          maxLength={COVER_LETTER_LIMITS.line}
          autoComplete="name"
          className={fieldClass}
        />
      </Field>

      <Field
        id={`${id}-footer-name`}
        label={dict.footerName}
        extra={<span className={hintClass}>{dict.footerNameHint}</span>}
      >
        <input
          id={`${id}-footer-name`}
          value={letter.footerName}
          onChange={(e) => update({ footerName: e.target.value })}
          placeholder={dict.footerNamePlaceholder}
          maxLength={COVER_LETTER_LIMITS.line}
          autoComplete="off"
          className={fieldClass}
        />
      </Field>

      <Field
        id={`${id}-link`}
        label={dict.link}
        extra={<span className={hintClass}>{dict.linkHint}</span>}
      >
        <input
          id={`${id}-link`}
          value={letter.link}
          onChange={(e) => update({ link: e.target.value })}
          placeholder={dict.linkPlaceholder}
          maxLength={COVER_LETTER_LIMITS.line}
          autoComplete="url"
          autoCapitalize="off"
          spellCheck={false}
          className={fieldClass}
        />
      </Field>

      <Field
        id={`${id}-date`}
        label={dict.date}
        extra={
          <button
            type="button"
            onClick={() => update({ date: today() })}
            className={textButtonClass}
          >
            {dict.today}
          </button>
        }
      >
        <input
          id={`${id}-date`}
          type="date"
          value={letter.date}
          onChange={(e) => update({ date: e.target.value })}
          className={fieldClass}
        />
      </Field>

      <Field id={`${id}-title`} label={dict.documentTitle}>
        <input
          id={`${id}-title`}
          value={letter.title}
          onChange={(e) => update({ title: e.target.value })}
          placeholder={dict.template.title}
          maxLength={COVER_LETTER_LIMITS.line}
          autoComplete="off"
          className={fieldClass}
        />
      </Field>

      <Field
        id={`${id}-body`}
        label={dict.body}
        extra={
          <span className={`${hintClass} tabular-nums`}>
            {dict.characters(letter.body.length)}
          </span>
        }
      >
        <textarea
          id={`${id}-body`}
          value={letter.body}
          onChange={(e) => update({ body: e.target.value })}
          placeholder={dict.bodyPlaceholder}
          maxLength={COVER_LETTER_LIMITS.body}
          rows={12}
          className={`${fieldClass} min-h-64 resize-y field-sizing-content`}
        />
      </Field>

      <button
        type="button"
        onClick={reset}
        className={`${textButtonClass} self-start`}
      >
        {dict.reset}
      </button>
    </div>
  );
}
