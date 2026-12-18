import { useState, type FormEvent } from 'react';
import { CalendarPlus, Check, Loader2 } from 'lucide-react';
import {
  submitRsvp,
  type AttendingChoice,
  type RsvpSubmissionInput,
} from '../lib/firebase';
import type { TranslationDict } from '../lib/i18n';
import { buildGoogleCalendarUrl, RSVP_CONSTRAINTS } from '../lib/weddingConfig';
import { BotanicalDivider } from './BotanicalLineArt';

interface RsvpSectionProps {
  t: TranslationDict;
  weddingId: string;
}

interface FieldErrors {
  fullName?: string;
  email?: string;
  guestCount?: string;
  notes?: string;
}

export function RsvpSection({ t, weddingId }: RsvpSectionProps) {
  const r = t.rsvpSection;
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [attending, setAttending] = useState<AttendingChoice>('unspecified');
  const [guestCount, setGuestCount] = useState(1);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<RsvpSubmissionInput | null>(null);

  const validate = (): boolean => {
    const nextErrors: FieldErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedNotes = notes.trim();

    if (trimmedName.length < RSVP_CONSTRAINTS.fullNameMin) {
      nextErrors.fullName = r.validation.nameRequired;
    } else if (trimmedName.length > RSVP_CONSTRAINTS.fullNameMax) {
      nextErrors.fullName = r.validation.nameTooLong;
    }

    // Email is optional: validate only if the guest entered something
    if (
      trimmedEmail.length > 0 &&
      (trimmedEmail.length < RSVP_CONSTRAINTS.emailMin ||
        trimmedEmail.length > RSVP_CONSTRAINTS.emailMax ||
        !RSVP_CONSTRAINTS.emailPattern.test(trimmedEmail))
    ) {
      nextErrors.email = r.validation.emailInvalid;
    }

    if (
      attending === 'yes' &&
      (guestCount < RSVP_CONSTRAINTS.guestCountMin || guestCount > RSVP_CONSTRAINTS.guestCountMax)
    ) {
      nextErrors.guestCount = r.validation.guestsRange;
    }

    if (trimmedNotes.length > RSVP_CONSTRAINTS.notesMax) {
      nextErrors.notes = r.validation.notesTooLong;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAttendingChange = (choice: AttendingChoice) => {
    setAttending(choice);
    if (choice === 'yes' && guestCount < 1) {
      setGuestCount(1);
    }
    setErrors((prev) => ({ ...prev, guestCount: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      return;
    }

    const payload: RsvpSubmissionInput = {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      attending,
      guestCount: attending === 'yes' ? guestCount : 0,
      notes: notes.trim(),
    };

    setIsSubmitting(true);
    try {
      await submitRsvp(weddingId, payload);
      setConfirmation(payload);
      setFullName('');
      setEmail('');
      setNotes('');
      setAttending('unspecified');
      setGuestCount(1);
      setErrors({});
    } catch (error) {
      console.error('Failed to save RSVP:', error);
      setSubmitError(r.submitError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitAnother = () => {
    setConfirmation(null);
    setSubmitError(null);
    setErrors({});
  };

  const getConfirmHeading = (status: AttendingChoice) => {
    if (status === 'yes') return r.confirm.yesHeading;
    if (status === 'no') return r.confirm.noHeading;
    return r.confirm.unspecifiedHeading;
  };

  const getConfirmSummary = (item: RsvpSubmissionInput) => {
    if (item.attending === 'yes') return r.confirm.yesSummary(item.fullName, item.guestCount);
    if (item.attending === 'no') return r.confirm.noSummary(item.fullName);
    return r.confirm.unspecifiedSummary(item.fullName);
  };

  const getConfirmStatusLabel = (status: AttendingChoice) => {
    if (status === 'yes') return r.confirm.statusYes;
    if (status === 'no') return r.confirm.statusNo;
    return r.confirm.statusUnspecified;
  };

  return (
    <section
      id="rsvp"
      className="scroll-mt-20 border-t border-[#DDD7C9] bg-[#F2EFE7]/75 py-20 md:py-28"
    >
      <div className="mx-auto max-w-2xl px-6 md:px-10">
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.16em] text-[#5A625A] uppercase">
            {r.kicker}
          </p>
          <h2 className="mt-3 font-display text-4xl font-medium tracking-tight text-[#222622] text-balance sm:text-5xl">
            {r.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5A625A]">{r.intro}</p>
          <p className="mt-2 text-xs leading-relaxed text-[#4F6352]">{r.optionalNotice}</p>
          <BotanicalDivider className="mt-6" />
        </div>

        <div className="mt-10 border border-[#DDD7C9] bg-white p-7 sm:p-10 md:p-12">
          {confirmation ? (
            <div className="py-4 text-center" role="status" aria-live="polite">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#4F6352] bg-[#4F6352]/8 text-[#4F6352]">
                <Check className="h-5 w-5 stroke-[1.75]" />
              </div>
              <h3 className="mt-5 font-display text-3xl font-medium text-[#222622]">
                {getConfirmHeading(confirmation.attending)}
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5A625A]">
                {getConfirmSummary(confirmation)}
              </p>

              <dl className="mx-auto mt-8 max-w-sm divide-y divide-[#DDD7C9] border-y border-[#DDD7C9] text-left text-sm">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#5A625A]">{r.confirm.rowName}</dt>
                  <dd className="font-medium text-[#222622] text-right">{confirmation.fullName}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#5A625A]">{r.confirm.rowEmail}</dt>
                  <dd className="text-[#222622] text-right break-all">
                    {confirmation.email || r.confirm.notProvided}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#5A625A]">{r.confirm.rowStatus}</dt>
                  <dd className="font-medium text-[#4F6352]">
                    {getConfirmStatusLabel(confirmation.attending)}
                  </dd>
                </div>
                {confirmation.attending === 'yes' && (
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[#5A625A]">{r.confirm.rowGuests}</dt>
                    <dd className="font-medium text-[#222622] tabular-nums">
                      {confirmation.guestCount}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {confirmation.attending !== 'no' && (
                  <a
                    href={buildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#4F6352] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3D4E40] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352] sm:w-auto"
                  >
                    <CalendarPlus className="h-4 w-4 stroke-[1.6]" />
                    <span>{r.confirm.addCalendar}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleSubmitAnother}
                  className="inline-flex min-h-[44px] w-full items-center justify-center border border-[#DDD7C9] bg-transparent px-6 py-2.5 text-sm font-medium text-[#222622] transition-colors hover:border-[#4F6352] hover:text-[#4F6352] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352] sm:w-auto"
                >
                  {r.confirm.submitAnother}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-xs font-medium tracking-[0.12em] text-[#222622] uppercase"
                >
                  {r.nameLabel}
                </label>
                <input
                  id="rsvp-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={RSVP_CONSTRAINTS.fullNameMax}
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                  placeholder={r.namePlaceholder}
                  className="mt-2 block w-full border border-[#DDD7C9] bg-[#FAF8F3]/60 px-4 py-3 text-sm text-[#222622] placeholder:text-[#5A625A]/60 transition-colors focus:border-[#4F6352] focus:bg-white focus:outline-none"
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'rsvp-name-error' : undefined}
                />
                {errors.fullName && (
                  <p id="rsvp-name-error" className="mt-1.5 text-xs text-[#8C2F2B]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="rsvp-email"
                    className="block text-xs font-medium tracking-[0.12em] text-[#222622] uppercase"
                  >
                    {r.emailLabel}
                  </label>
                  <span className="text-xs text-[#5A625A]">{r.emailOptional}</span>
                </div>
                <input
                  id="rsvp-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={RSVP_CONSTRAINTS.emailMax}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder={r.emailPlaceholder}
                  className="mt-2 block w-full border border-[#DDD7C9] bg-[#FAF8F3]/60 px-4 py-3 text-sm text-[#222622] placeholder:text-[#5A625A]/60 transition-colors focus:border-[#4F6352] focus:bg-white focus:outline-none"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'rsvp-email-error' : undefined}
                />
                {errors.email && (
                  <p id="rsvp-email-error" className="mt-1.5 text-xs text-[#8C2F2B]">
                    {errors.email}
                  </p>
                )}
              </div>

              <fieldset>
                <div className="flex items-baseline justify-between gap-2">
                  <legend className="block text-xs font-medium tracking-[0.12em] text-[#222622] uppercase">
                    {r.attendingLegend}
                  </legend>
                  <span className="text-xs text-[#5A625A]">{r.attendingOptional}</span>
                </div>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(
                    [
                      { value: 'yes', label: r.yesLabel },
                      { value: 'no', label: r.noLabel },
                      { value: 'unspecified', label: r.unspecifiedLabel },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleAttendingChange(option.value)}
                      aria-pressed={attending === option.value}
                      className={`flex min-h-[48px] items-center justify-center border px-3 py-2.5 text-center text-xs font-medium transition-colors sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352] ${
                        attending === option.value
                          ? 'border-[#4F6352] bg-[#4F6352] text-white'
                          : 'border-[#DDD7C9] bg-[#FAF8F3]/60 text-[#222622] hover:border-[#4F6352]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="rsvp-guests"
                  className={`block text-xs font-medium tracking-[0.12em] uppercase ${
                    attending !== 'yes' ? 'text-[#5A625A]/70' : 'text-[#222622]'
                  }`}
                >
                  {r.guestsLabel}
                </label>
                <select
                  id="rsvp-guests"
                  name="guestCount"
                  disabled={attending !== 'yes'}
                  value={attending !== 'yes' ? 0 : guestCount}
                  onChange={(e) => {
                    setGuestCount(Number(e.target.value));
                    if (errors.guestCount) {
                      setErrors((prev) => ({ ...prev, guestCount: undefined }));
                    }
                  }}
                  className="mt-2 block w-full border border-[#DDD7C9] bg-[#FAF8F3]/60 px-4 py-3 text-sm text-[#222622] transition-colors focus:border-[#4F6352] focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F2EFE7] disabled:text-[#5A625A]"
                >
                  {attending !== 'yes' ? (
                    <option value={0}>{r.guestsDisabledOption}</option>
                  ) : (
                    [1, 2, 3, 4, 5, 6].map((count) => (
                      <option key={count} value={count}>
                        {count} {count === 1 ? r.guestSingular : r.guestPlural}
                      </option>
                    ))
                  )}
                </select>
                {errors.guestCount && (
                  <p className="mt-1.5 text-xs text-[#8C2F2B]">{errors.guestCount}</p>
                )}
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="rsvp-notes"
                    className="block text-xs font-medium tracking-[0.12em] text-[#222622] uppercase"
                  >
                    {r.notesLabel}
                  </label>
                  <span className="text-xs text-[#5A625A] tabular-nums">
                    {notes.length}/{RSVP_CONSTRAINTS.notesMax}
                  </span>
                </div>
                <textarea
                  id="rsvp-notes"
                  name="notes"
                  rows={3}
                  maxLength={RSVP_CONSTRAINTS.notesMax}
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    if (errors.notes) setErrors((prev) => ({ ...prev, notes: undefined }));
                  }}
                  placeholder={r.notesPlaceholder}
                  className="mt-2 block w-full resize-y border border-[#DDD7C9] bg-[#FAF8F3]/60 px-4 py-3 text-sm text-[#222622] placeholder:text-[#5A625A]/60 transition-colors focus:border-[#4F6352] focus:bg-white focus:outline-none"
                />
                {errors.notes && (
                  <p className="mt-1.5 text-xs text-[#8C2F2B]">{errors.notes}</p>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="border border-[#8C2F2B]/30 bg-[#FDF3F2] px-4 py-3 text-sm text-[#7A2320]"
                >
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#4F6352] px-6 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-[#3D4E40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{r.submittingButton}</span>
                  </>
                ) : (
                  <span>{r.submitButton}</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
