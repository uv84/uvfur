"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { APPLIANCE_BRANDS } from "@/lib/brands";
import type { HomeCategoryLabel } from "@/lib/home-categories";
import type { SupportRequestType } from "@/lib/support";
import {
  createSupportRequest,
  type SupportRequestState,
} from "./support-actions";

const initialState: SupportRequestState = {};
const subscribeToNoop = () => () => {};
const getPortalTarget = () => document.body;
const getServerPortalTarget = () => null;

type SupportRequestButtonProps = {
  categories: readonly {
    label: HomeCategoryLabel;
    slug?: string;
  }[];
  children: ReactNode;
  className: string;
  showRepairRates?: boolean;
  requestType: SupportRequestType;
  requestTitle: string;
};

export function SupportRequestButton({
  categories,
  children,
  className,
  showRepairRates = false,
  requestType,
  requestTitle,
}: SupportRequestButtonProps) {
  const [dialogView, setDialogView] = useState<"closed" | "rates" | "request">(
    "closed",
  );
  const triggerRef = useRef<HTMLButtonElement>(null);

  const closeDialog = useCallback(() => {
    setDialogView("closed");
    triggerRef.current?.focus();
  }, []);

  return (
    <>
      <button
        className={className}
        onClick={() => setDialogView(showRepairRates ? "rates" : "request")}
        ref={triggerRef}
        type="button"
      >
        {children}
      </button>
      {dialogView !== "closed" && (
        <SupportRequestDialog
          categories={categories}
          onBook={() => setDialogView("request")}
          onClose={closeDialog}
          requestTitle={requestTitle}
          requestType={requestType}
          view={dialogView}
        />
      )}
    </>
  );
}

function SupportRequestDialog({
  categories,
  onBook,
  onClose,
  requestTitle,
  requestType,
  view,
}: {
  categories: readonly { label: HomeCategoryLabel; slug?: string }[];
  onBook: () => void;
  onClose: () => void;
  requestTitle: string;
  requestType: SupportRequestType;
  view: "rates" | "request";
}) {
  const portalTarget = useSyncExternalStore(
    subscribeToNoop,
    getPortalTarget,
    getServerPortalTarget,
  );

  if (!portalTarget) {
    return null;
  }

  return createPortal(
    <SupportRequestDialogContent
      categories={categories}
      onBook={onBook}
      onClose={onClose}
      requestTitle={requestTitle}
      requestType={requestType}
      view={view}
    />,
    portalTarget,
  );
}

function SupportRequestDialogContent({
  categories,
  onBook,
  onClose,
  requestTitle,
  requestType,
  view,
}: {
  categories: readonly { label: HomeCategoryLabel; slug?: string }[];
  onBook: () => void;
  onClose: () => void;
  requestTitle: string;
  requestType: SupportRequestType;
  view: "rates" | "request";
}) {
  const [state, formAction, pending] = useActionState(
    createSupportRequest,
    initialState,
  );
  const closeButtonRef = useRef<HTMLButtonElement>(null);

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
        aria-labelledby="support-request-title"
        aria-modal="true"
        className="price-modal"
        role="dialog"
      >
        <button
          aria-label={view === "rates" ? "Close repair rates" : "Close support request"}
          className="price-modal-close"
          disabled={pending}
          onClick={onClose}
          ref={closeButtonRef}
          type="button"
        >
          ×
        </button>
        {view === "rates" ? (
          <div className="repair-rate-content">
            <p className="eyebrow">Repair service</p>
            <h2 id="support-request-title">Repair call rates</h2>
            <div className="repair-rate-summary">
              <span>Visit charges</span>
              <strong>₹350</strong>
            </div>
            <p className="price-modal-product">
              Book a repair request and our team will follow up with you.
            </p>
            <button
              className="price-request-submit"
              onClick={onBook}
              type="button"
            >
              Book a repair <span aria-hidden="true">↗</span>
            </button>
          </div>
        ) : state.message ? (
          <div className="price-request-success" role="status">
            <span aria-hidden="true">✓</span>
            <h2 id="support-request-title">Request received.</h2>
            <p>{state.message}</p>
            {state.whatsappNotificationError && (
              <p className="price-request-error" role="alert">
                {state.whatsappNotificationError}
              </p>
            )}
            {state.whatsappUrl && (
              <a className="price-request-submit" href={state.whatsappUrl}>
                Continue to WhatsApp <span aria-hidden="true">↗</span>
              </a>
            )}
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
            <p className="eyebrow">Here to help</p>
            <h2 id="support-request-title">{requestTitle}</h2>
            <p className="price-modal-product">
              Share your appliance details and our team will follow up.
            </p>
            <form action={formAction} className="price-request-form">
              <input name="requestType" type="hidden" value={requestType} />
              <label>
                Brand name
                <select autoComplete="organization" name="brandName" required>
                  <option value="">Select a brand</option>
                  {APPLIANCE_BRANDS.map((brand) => (
                    <option key={brand.name} value={brand.name}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Category
                <select name="categoryName" required>
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.label} value={category.label}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Customer name
                <input
                  autoComplete="name"
                  maxLength={120}
                  minLength={2}
                  name="customerName"
                  placeholder="Your name"
                  required
                />
              </label>
              <label>
                Phone number
                <input
                  autoComplete="tel"
                  maxLength={20}
                  name="phone"
                  placeholder="Your phone number"
                  required
                  type="tel"
                />
              </label>
              <label>
                Email <span className="support-request-optional">(optional)</span>
                <input
                  autoComplete="email"
                  maxLength={254}
                  name="email"
                  placeholder="you@example.com"
                  type="email"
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
                {pending ? "Sending request..." : "Send support request"}
                <span aria-hidden="true">↗</span>
              </button>
              <p className="price-request-privacy">
                Your details are saved securely so our team can follow up with you.
              </p>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
