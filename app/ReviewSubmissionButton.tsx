"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  submitReview,
  type ReviewSubmissionState,
} from "./testimonial-actions";

const initialState: ReviewSubmissionState = {};
const subscribeToNoop = () => () => {};
const getPortalTarget = () => document.body;
const getServerPortalTarget = () => null;
const ratingOptions = [1, 2, 3, 4, 5];

export function ReviewSubmissionButton() {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const closeDialog = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <>
      <button
        className="review-write-button"
        onClick={() => setIsOpen(true)}
        ref={triggerRef}
        type="button"
      >
        Write a Review
      </button>
      {isOpen && <ReviewDialog onClose={closeDialog} />}
    </>
  );
}

function ReviewDialog({ onClose }: { onClose: () => void }) {
  const portalTarget = useSyncExternalStore(
    subscribeToNoop,
    getPortalTarget,
    getServerPortalTarget,
  );

  if (!portalTarget) {
    return null;
  }

  return createPortal(<ReviewDialogContent onClose={onClose} />, portalTarget);
}

function ReviewDialogContent({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(submitReview, initialState);
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const visibleRating = hoveredRating ?? rating;

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, pending]);

  return (
    <div
      className="price-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="review-dialog-title"
        aria-modal="true"
        className="price-modal"
        role="dialog"
      >
        <button
          aria-label="Close review form"
          className="price-modal-close"
          disabled={pending}
          onClick={onClose}
          ref={closeButtonRef}
          type="button"
        >
          ×
        </button>
        {state.message ? (
          <div className="price-request-success" role="status">
            <span aria-hidden="true">✓</span>
            <h2 id="review-dialog-title">Thank you for your review.</h2>
            <p>{state.message}</p>
            <button
              className="price-request-submit"
              onClick={onClose}
              type="button"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow">Good words from our customers</p>
            <h2 id="review-dialog-title">Share your experience.</h2>
            <p className="price-modal-product">
              Tell us how we did. Our team reviews submissions before featuring
              them on the homepage.
            </p>
            <form action={formAction} className="price-request-form review-form">
              <label>
                Your name
                <input
                  autoComplete="name"
                  maxLength={120}
                  minLength={2}
                  name="customerName"
                  placeholder="Your name"
                  required
                />
              </label>
              <fieldset className="review-rating-fieldset">
                <legend>Your rating</legend>
                <div
                  className="review-rating-stars"
                  onMouseLeave={() => setHoveredRating(null)}
                >
                  {ratingOptions.map((option) => (
                    <label
                      className={`review-rating-option${option <= visibleRating ? " is-active" : ""}`}
                      key={option}
                      onMouseEnter={() => setHoveredRating(option)}
                    >
                      <input
                        aria-label={`${option} ${option === 1 ? "star" : "stars"}`}
                        checked={rating === option}
                        name="rating"
                        onBlur={() => setHoveredRating(null)}
                        onChange={() => setRating(option)}
                        onFocus={() => setHoveredRating(option)}
                        required
                        type="radio"
                        value={option}
                      />
                      <span aria-hidden="true">★</span>
                    </label>
                  ))}
                </div>
                <p aria-live="polite" className="review-rating-value">
                  {visibleRating} of 5 stars
                </p>
              </fieldset>
              <label>
                Your review
                <textarea
                  maxLength={2000}
                  minLength={10}
                  name="content"
                  placeholder="Share a few details about your experience."
                  required
                  rows={5}
                />
              </label>
              {state.error && (
                <p className="price-request-error" role="alert">
                  {state.error}
                </p>
              )}
              <button
                className="price-request-submit"
                disabled={pending}
                type="submit"
              >
                {pending ? "Submitting review..." : "Submit review"}
                <span aria-hidden="true">↗</span>
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
