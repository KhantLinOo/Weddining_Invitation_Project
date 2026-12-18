import { useState, type FormEvent } from 'react';
import { CalendarPlus, Check, Loader2 } from 'lucide-react';
import {
  submitRsvp,
  type AttendingChoice,
  type RsvpSubmissionInput,
} from '../lib/firebase';
import { buildGoogleCalendarUrl, RSVP_CONSTRAINTS, WEDDING } from '../lib/weddingConfig';
import { BotanicalDivider } from './BotanicalLineArt';

interface FieldErrors {
  fullName?: string;
  email?: string;
  guestCount?: string;
  notes?: string;
}

export function RsvpSection() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [attending, setAttending] = useState<AttendingChoice>('yes');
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
      nextErrors.fullName = 'Please enter your full name.';
    } else if (trimmedName.length > RSVP_CONSTRAINTS.fullNameMax) {
      nextErrors.fullName = `Name must be ${RSVP_CONSTRAINTS.fullNameMax} characters or fewer.`;
    }

    if (
      trimmedEmail.length < RSVP_CONSTRAINTS.emailMin ||
      trimmedEmail.length > RSVP_CONSTRAINTS.emailMax ||
      !RSVP_CONSTRAINTS.emailPattern.test(trimmedEmail)
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (
      attending === 'yes' &&
      (guestCount < RSVP_CONSTRAINTS.guestCountMin || guestCount > RSVP_CONSTRAINTS.guestCountMax)
    ) {
      nextErrors.guestCount = `Please choose between ${RSVP_CONSTRAINTS.guestCountMin} and ${RSVP_CONSTRAINTS.guestCountMax} guests.`;
    }

    if (trimmedNotes.length > RSVP_CONSTRAINTS.notesMax) {
      nextErrors.notes = `Notes must be ${RSVP_CONSTRAINTS.notesMax} characters or fewer.`;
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
      await submitRsvp(payload);
      setConfirmation(payload);
      setFullName('');
      setEmail('');
      setNotes('');
      setAttending('yes');
      setGuestCount(1);
      setErrors({});
    } catch (error) {
      console.error('Failed to save RSVP:', error);
      setSubmitError(
        'We could not record your RSVP right now. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitAnother = () => {
    setConfirmation(null);
    setSubmitError(null);
    setErrors({});
  };

  return (
    <section
      id="rsvp"
      className="scroll-mt-20 border-t border-[#DDD7C9] bg-[#F2EFE7]/75 py-20 md:py-28"
    >
      <div className="mx-auto max-w-2xl px-6 md:px-10">
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.18em] text-[#5A625A] uppercase">
            Kindly Reply
          </p>
          <h2 className="mt-3 font-display text-4xl font-medium tracking-tight text-[#222622] text-balance sm:text-5xl">
            RSVP Online
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5A625A]">
            Please let us know whether you can join us by {WEDDING.rsvpDeadline}. Responses are saved
            directly to our guest list.
          </p>
          <BotanicalDivider className="mt-6" />
        </div>

        <div className="mt-10 border border-[#DDD7C9] bg-white p-7 sm:p-10 md:p-12">
          {confirmation ? (
            <div className="py-4 text-center" role="status" aria-live="polite">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#4F6352] bg-[#4F6352]/8 text-[#4F6352]">
                <Check className="h-5 w-5 stroke-[1.75]" />
              </div>
              <h3 className="mt-5 font-display text-3xl font-medium text-[#222622]">
                {confirmation.attending === 'yes'
                  ? 'We look forward to celebrating with you'
                  : 'Thank you for letting us know'}
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5A625A]">
                {confirmation.attending === 'yes'
                  ? `Your attendance for ${confirmation.guestCount} ${
                      confirmation.guestCount === 1 ? 'guest' : 'guests'
                    } has been recorded under ${confirmation.fullName}.`
                  : `Your response has been recorded under ${confirmation.fullName}. You will be warmly missed on our wedding day.`}
              </p>

              <dl className="mx-auto mt-8 max-w-sm divide-y divide-[#DDD7C9] border-y border-[#DDD7C9] text-left text-sm">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#5A625A]">Guest Name</dt>
                  <dd className="font-medium text-[#222622] text-right">{confirmation.fullName}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#5A625A]">Email</dt>
                  <dd className="text-[#222622] text-right break-all">{confirmation.email}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-[#5A625A]">Status</dt>
                  <dd className="font-medium text-[#4F6352]">
                    {confirmation.attending === 'yes' ? 'Joyfully Attending' : 'Unable to Attend'}
                  </dd>
                </div>
                {confirmation.attending === 'yes' && (
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[#5A625A]">Party Size</dt>
                    <dd className="font-medium text-[#222622] tabular-nums">
                      {confirmation.guestCount}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {confirmation.attending === 'yes' && (
                  <a
                    href={buildGoogleCalendarUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#4F6352] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3D4E40] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352] sm:w-auto"
                  >
                    <CalendarPlus className="h-4 w-4 stroke-[1.6]" />
                    <span>Add to Google Calendar</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleSubmitAnother}
                  className="inline-flex min-h-[44px] w-full items-center justify-center border border-[#DDD7C9] bg-transparent px-6 py-2.5 text-sm font-medium text-[#222622] transition-colors hover:border-[#4F6352] hover:text-[#4F6352] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352] sm:w-auto"
                >
                  Submit Another Response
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
                  Full Name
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
                  placeholder="e.g., May Thu Aung"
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
                <label
                  htmlFor="rsvp-email"
                  className="block text-xs font-medium tracking-[0.12em] text-[#222622] uppercase"
                >
                  Email Address
                </label>
                <input
                  id="rsvp-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={RSVP_CONSTRAINTS.emailMax}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="you@example.com"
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
                <legend className="block text-xs font-medium tracking-[0.12em] text-[#222622] uppercase">
                  Will You Be Attending?
                </legend>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleAttendingChange('yes')}
                    aria-pressed={attending === 'yes'}
                    className={`flex min-h-[48px] items-center justify-center border px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352] ${
                      attending === 'yes'
                        ? 'border-[#4F6352] bg-[#4F6352] text-white'
                        : 'border-[#DDD7C9] bg-[#FAF8F3]/60 text-[#222622] hover:border-[#4F6352]'
                    }`}
                  >
                    Joyfully Accepts
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAttendingChange('no')}
                    aria-pressed={attending === 'no'}
                    className={`flex min-h-[48px] items-center justify-center border px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352] ${
                      attending === 'no'
                        ? 'border-[#4F6352] bg-[#4F6352] text-white'
                        : 'border-[#DDD7C9] bg-[#FAF8F3]/60 text-[#222622] hover:border-[#4F6352]'
                    }`}
                  >
                    Regretfully Declines
                  </button>
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="rsvp-guests"
                  className={`block text-xs font-medium tracking-[0.12em] uppercase ${
                    attending === 'no' ? 'text-[#5A625A]/70' : 'text-[#222622]'
                  }`}
                >
                  Number of Guests
                </label>
                <select
                  id="rsvp-guests"
                  name="guestCount"
                  disabled={attending === 'no'}
                  value={attending === 'no' ? 0 : guestCount}
                  onChange={(e) => {
                    setGuestCount(Number(e.target.value));
                    if (errors.guestCount) {
                      setErrors((prev) => ({ ...prev, guestCount: undefined }));
                    }
                  }}
                  className="mt-2 block w-full border border-[#DDD7C9] bg-[#FAF8F3]/60 px-4 py-3 text-sm text-[#222622] transition-colors focus:border-[#4F6352] focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F2EFE7] disabled:text-[#5A625A]"
                >
                  {attending === 'no' ? (
                    <option value={0}>0 — Not attending</option>
                  ) : (
                    [1, 2, 3, 4, 5, 6].map((count) => (
                      <option key={count} value={count}>
                        {count} {count === 1 ? 'Guest' : 'Guests'}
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
                    Dietary Notes or Wishes (Optional)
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
                  placeholder="Share any allergies, accessibility requests, or a short note for Htin Lin & Hnin"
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
                    <span>Sending RSVP...</span>
                  </>
                ) : (
                  <span>Confirm RSVP</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
