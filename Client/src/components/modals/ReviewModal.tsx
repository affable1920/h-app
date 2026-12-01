import { useState, type SubmitEvent } from "react";
import { Star } from "lucide-react";

import Button from "../lib/button/Button";
import { removeModal } from "@/stores/modal-store";
import type { MutationSubmissionOptions } from "@/hooks/use-http";
import { toast } from "sonner";
import type { APIError } from "@/types/http";
import { cn } from "@/utils/utils";
import type { ReviewResponse } from "@/hooks/use-review";

export type ReviewSubmission = {
  rating: number;
  comment: string;
};

type BaseReviewModalProps = {
  subject: string;
  subjectName: string;
  initialRating?: number;
  initialComment?: string;
  submitLabel?: string;
  onCancel?: () => void;
};

type ReadonlyReviewModal = { readOnly: true; onSubmit?: never };
type EditableReviewModal = {
  readOnly?: false;
  onSubmit: (
    review: ReviewSubmission,
    options?: MutationSubmissionOptions<ReviewResponse>,
  ) => void;
};

export type ReviewModalProps = BaseReviewModalProps &
  (ReadonlyReviewModal | EditableReviewModal);

function ReviewModal(props: ReviewModalProps) {
  const {
    subject,
    subjectName,
    onCancel,
    onSubmit,
    readOnly,
    initialRating = 0,
    initialComment = "",
    submitLabel = "Submit review",
  } = props;

  const [rating, setRating] = useState(
    Number.isInteger(initialRating) && initialRating >= 0 && initialRating <= 5
      ? initialRating
      : 0,
  );
  const [comment, setComment] = useState(initialComment);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSubmit(ev: SubmitEvent) {
    ev.preventDefault();

    if (rating === 0 || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    if (!readOnly) {
      onSubmit(
        { rating, comment: comment.trim() },
        {
          onSuccess() {
            removeModal();
            toast.info("Your review has been recorded successfully. ");
          },
          onError(ex) {
            const resolved = ex as APIError;
            toast.error(resolved.code, {
              description: resolved.message,
              duration: 3000,
            });
          },
          onSettled() {
            setIsSubmitting(false);
          },
        },
      );
    }
  }

  function handleCancel() {
    onCancel?.();
    removeModal();
  }

  const visibleRating = hoveredRating || rating;

  return (
    <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">
      <div className="text-center">
        <p className="text-md font-semibold text-stone-200">
          How was your experience?
        </p>
        <p className="mt-0.5 text-base text-stone-300/90 font-semibold capitalize">
          Reviewing {subject} {subjectName}
        </p>
      </div>

      <fieldset
        disabled={readOnly}
        className="flex flex-col items-center gap-2"
      >
        <legend className="sr-only">Your rating</legend>
        <div
          className="flex items-center gap-1"
          onMouseLeave={() => setHoveredRating(0)}
          role="group"
          aria-label="Choose a rating from 1 to 5 stars"
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              disabled={readOnly}
              aria-readonly={readOnly}
              key={value}
              type="button"
              aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
              aria-pressed={rating === value}
              {...(readOnly
                ? {}
                : {
                    onMouseEnter: () => setHoveredRating(value),
                    onFocus: () => setHoveredRating(value),
                    onBlur: () => setHoveredRating(0),
                    onClick: () => setRating(value),
                  })}
              className={cn(
                `rounded p-1 text-amber-400`,
                readOnly
                  ? "cursor-default"
                  : `focus-visible:outline-2 focus-visible:outline-offset-2 
                focus-visible:outline-amber-400 cursor-pointer transition-transform hover:scale-110`,
              )}
            >
              <Star
                size={24}
                strokeWidth={1.8}
                fill={value <= visibleRating ? "currentColor" : "transparent"}
              />
            </button>
          ))}
        </div>
        <span className="min-h-5 text-sm text-stone-400" aria-live="polite">
          {visibleRating ? `${visibleRating} out of 5` : "Select a star rating"}
        </span>
      </fieldset>

      <article className="flex flex-col gap-2">
        <div className="space-y-2">
          <label
            htmlFor="comment"
            className="flex flex-col px-1 gap-2 text-sm font-medium text-stone-200"
          >
            <p>
              Share more about your experience{" "}
              <span className="font-normal text-stone-300 italic">
                (optional)
              </span>
            </p>
          </label>

          <textarea
            readOnly={readOnly}
            disabled={readOnly}
            id="comment"
            aria-multiline="true"
            spellCheck="false"
            style={{
              minHeight: 80,
              lineHeight: 1.8,
            }}
            value={comment}
            onChange={(ev) => setComment(ev.target.value)}
            maxLength={1000}
            placeholder="What went well? What could be better?"
            className={cn(
              `w-full resize-none rounded-lg border border-stone-600 bg-layout px-3 py-2 
          text-sm font-normal text-stone-100 placeholder:text-stone-500 focus:border-amber-400 
          focus:outline-none placeholder:italic`,
              !readOnly && "shadow-md shadow-black/40",
            )}
          />
        </div>

        <span className="self-end text-xs font-normal text-stone-400 px-1">
          {comment.length} / 1000
        </span>
      </article>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          color="secondary"
          size="xs"
          onClick={handleCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          color="white"
          size="xs"
          loading={isSubmitting}
          disabled={readOnly || rating === 0}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default ReviewModal;
