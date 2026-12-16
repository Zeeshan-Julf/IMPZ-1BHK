const PIXEL_ID = '29159766070361419';

export const ALLOWED_EVENTS = new Set([
  'IMPZ_PageView',
  'IMPZ_Brochure50Percent',
  'IMPZ_Brochure100Percent',
  'IMPZ_ViewChargesClick',
  'IMPZ_WhatsAppNow',
  'IMPZ_CallNow',
] as const);

export type IMPZEventName =
  | 'IMPZ_PageView'
  | 'IMPZ_Brochure50Percent'
  | 'IMPZ_Brochure100Percent'
  | 'IMPZ_ViewChargesClick'
  | 'IMPZ_WhatsAppNow'
  | 'IMPZ_CallNow';

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
    };
    _fbq?: unknown;
    __impzPixelInitialized?: boolean;
    __impzTrackedEvents?: Set<string>;
    __impzEngagementInitialized?: boolean;
    __impzConsentDenied?: boolean;
    __impzTrackingConsent?: boolean;
    __cmpConsent?: boolean;
  }
}

export function hasTrackingConsent(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.__impzConsentDenied === true) return false;
  if (window.__impzTrackingConsent === false) return false;
  if (window.__cmpConsent === false) return false;
  return true;
}

export function trackIMPZEvent(eventName: IMPZEventName): boolean {
  if (!ALLOWED_EVENTS.has(eventName)) return false;
  if (!hasTrackingConsent()) return false;

  window.__impzTrackedEvents ??= new Set<string>();

  if (window.__impzTrackedEvents.has(eventName)) {
    return false;
  }

  if (typeof window.fbq !== 'function') {
    return false;
  }

  window.__impzTrackedEvents.add(eventName);

  try {
    window.fbq('trackSingleCustom', PIXEL_ID, eventName);
    return true;
  } catch (error) {
    console.warn('Meta Pixel dispatch failed:', error);
    return false;
  }
}

interface EngagementElements {
  headerEl: HTMLElement | null;
  brochureEl: HTMLElement | null;
  rentalChargesEl: HTMLElement | null;
}

interface EngagementControllerState {
  elements: EngagementElements;
  isProgrammaticScroll: boolean;
  programmaticCancelId: number | null;
  programmaticScrollEndHandler: (() => void) | null;
  hasManualIntent: boolean;
  lastManualInputAt: number;
  lastScrollY: number;
  lastBrochureProgress: number;
  lastDistanceToBottom: number;
  resizeObserver: ResizeObserver | null;
  observedEls: Set<Element>;
}

const state: EngagementControllerState = {
  elements: {
    headerEl: null,
    brochureEl: null,
    rentalChargesEl: null,
  },
  isProgrammaticScroll: false,
  programmaticCancelId: null,
  programmaticScrollEndHandler: null,
  hasManualIntent: false,
  lastManualInputAt: 0,
  lastScrollY: 0,
  lastBrochureProgress: 0,
  lastDistanceToBottom: Infinity,
  resizeObserver: null,
  observedEls: new Set(),
};

const SCROLL_KEYS = new Set([
  'ArrowDown',
  'ArrowUp',
  'PageDown',
  'PageUp',
  ' ',
  'Home',
  'End',
]);

const BOTTOM_TOLERANCE_PX = 12;
const MANUAL_INTENT_WINDOW_MS = 2500;

function getHeaderHeight(): number {
  const { headerEl } = state.elements;
  return headerEl ? headerEl.getBoundingClientRect().height : 0;
}

function updateStickyBarHeightVar(): void {
  const height = Math.ceil(getHeaderHeight());
  if (height > 0) {
    document.documentElement.style.setProperty('--bar-h', `${height}px`);
  }
}

function getBrochureMetrics(): {
  brochureProgress: number;
  brochureHeight: number;
  distanceToBottom: number;
} {
  const { brochureEl } = state.elements;
  const scrollY = window.scrollY;
  const viewportHeight = window.innerHeight;
  const docHeight = Math.max(
    document.documentElement.scrollHeight,
    document.body.scrollHeight
  );
  const distanceToBottom = docHeight - (scrollY + viewportHeight);

  if (!brochureEl) {
    return {
      brochureProgress: 0,
      brochureHeight: 0,
      distanceToBottom,
    };
  }

  const rect = brochureEl.getBoundingClientRect();
  const brochureHeight = brochureEl.offsetHeight || rect.height;
  if (brochureHeight <= 0) {
    return {
      brochureProgress: 0,
      brochureHeight: 0,
      distanceToBottom,
    };
  }

  const brochureTopDoc = scrollY + rect.top;
  const viewedBottomInBrochure = scrollY + viewportHeight - brochureTopDoc;
  const brochureProgress = Math.max(
    0,
    Math.min(1, viewedBottomInBrochure / brochureHeight)
  );

  return {
    brochureProgress,
    brochureHeight,
    distanceToBottom,
  };
}

function syncLayoutBaseline(): void {
  const { brochureProgress, distanceToBottom } = getBrochureMetrics();
  state.lastScrollY = window.scrollY;
  state.lastBrochureProgress = brochureProgress;
  state.lastDistanceToBottom = distanceToBottom;
}

function clearProgrammaticMonitoring(): void {
  if (state.programmaticCancelId !== null) {
    cancelAnimationFrame(state.programmaticCancelId);
    state.programmaticCancelId = null;
  }
  if (state.programmaticScrollEndHandler) {
    window.removeEventListener('scrollend', state.programmaticScrollEndHandler);
    state.programmaticScrollEndHandler = null;
  }
}

function finishProgrammaticScroll(): void {
  clearProgrammaticMonitoring();
  state.isProgrammaticScroll = false;
  state.hasManualIntent = false;
  state.lastManualInputAt = 0;
  syncLayoutBaseline();
}

function markManualIntent(): void {
  if (state.isProgrammaticScroll) {
    // Visitor genuinely interrupted automatic smooth scrolling.
    // Cancel automatic state and re-baseline immediately so only genuine
    // subsequent manual movement is evaluated.
    finishProgrammaticScroll();
    return;
  }
  state.hasManualIntent = true;
  state.lastManualInputAt = performance.now();
}

function evaluateScrollEngagement(): void {
  const currentScrollY = window.scrollY;
  const { brochureProgress, brochureHeight, distanceToBottom } =
    getBrochureMetrics();

  if (state.isProgrammaticScroll) {
    state.lastScrollY = currentScrollY;
    state.lastBrochureProgress = brochureProgress;
    state.lastDistanceToBottom = distanceToBottom;
    return;
  }

  const movedDownward = currentScrollY > state.lastScrollY;
  const hasFreshManualIntent =
    state.hasManualIntent &&
    performance.now() - state.lastManualInputAt <= MANUAL_INTENT_WINDOW_MS;

  if (movedDownward && hasFreshManualIntent && brochureHeight > window.innerHeight) {
    if (state.lastBrochureProgress < 0.5 && brochureProgress >= 0.5) {
      trackIMPZEvent('IMPZ_Brochure50Percent');
    }

    if (
      state.lastDistanceToBottom > BOTTOM_TOLERANCE_PX &&
      distanceToBottom <= BOTTOM_TOLERANCE_PX
    ) {
      trackIMPZEvent('IMPZ_Brochure100Percent');
    }
  }

  state.lastScrollY = currentScrollY;
  state.lastBrochureProgress = brochureProgress;
  state.lastDistanceToBottom = distanceToBottom;
}

function attachObservedElements(): void {
  if (!state.resizeObserver) return;
  const candidates: Array<Element | null> = [
    document.documentElement,
    state.elements.headerEl,
    state.elements.brochureEl,
  ];
  for (const el of candidates) {
    if (el && !state.observedEls.has(el)) {
      state.resizeObserver.observe(el);
      state.observedEls.add(el);
    }
  }
}

export function registerIMPZElements(elements: EngagementElements): void {
  state.elements = elements;
  updateStickyBarHeightVar();
  attachObservedElements();
  syncLayoutBaseline();
}

export function initIMPZEngagement(elements: EngagementElements): void {
  registerIMPZElements(elements);

  if (typeof window === 'undefined') return;

  // Always check and dispatch IMPZ_PageView once per document (guarded by __impzTrackedEvents)
  trackIMPZEvent('IMPZ_PageView');

  // Ensure document-level listeners are registered strictly once per document
  if (window.__impzEngagementInitialized) {
    return;
  }
  window.__impzEngagementInitialized = true;

  const onWheel = () => markManualIntent();
  const onTouchStart = () => markManualIntent();
  const onTouchMove = () => markManualIntent();

  const onKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }
    if (SCROLL_KEYS.has(event.key)) {
      markManualIntent();
    }
  };

  const onPointerDown = (event: PointerEvent) => {
    // Detect scrollbar drag / click on root viewport scrollbar track
    const onVerticalScrollbar =
      event.clientX >= document.documentElement.clientWidth;
    const onHorizontalScrollbar =
      event.clientY >= document.documentElement.clientHeight;
    if (
      onVerticalScrollbar ||
      onHorizontalScrollbar ||
      event.target === document.documentElement
    ) {
      markManualIntent();
    }
  };

  const onScroll = () => {
    evaluateScrollEngagement();
  };

  const onLayoutChange = () => {
    updateStickyBarHeightVar();
    syncLayoutBaseline();
  };

  window.addEventListener('wheel', onWheel, { passive: true, capture: true });
  window.addEventListener('touchstart', onTouchStart, {
    passive: true,
    capture: true,
  });
  window.addEventListener('touchmove', onTouchMove, {
    passive: true,
    capture: true,
  });
  window.addEventListener('keydown', onKeyDown, {
    passive: true,
    capture: true,
  });
  window.addEventListener('pointerdown', onPointerDown, {
    passive: true,
    capture: true,
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onLayoutChange, { passive: true });
  window.addEventListener('orientationchange', onLayoutChange, {
    passive: true,
  });

  // Capturing image load events inside document to re-baseline layout without firing scroll events
  document.addEventListener(
    'load',
    (event) => {
      if (event.target instanceof HTMLImageElement) {
        syncLayoutBaseline();
      }
    },
    true
  );

  if (typeof ResizeObserver !== 'undefined') {
    state.resizeObserver = new ResizeObserver(() => {
      onLayoutChange();
    });
    attachObservedElements();
  }

  syncLayoutBaseline();
}

export function triggerProgrammaticScrollToCharges(): void {
  // Dispatch IMPZ_ViewChargesClick immediately before automatic scrolling begins
  trackIMPZEvent('IMPZ_ViewChargesClick');

  const { rentalChargesEl } = state.elements;
  if (!rentalChargesEl) return;

  updateStickyBarHeightVar();
  const headerHeight = getHeaderHeight();
  const maxScrollY = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const targetTop = Math.max(
    0,
    Math.min(
      maxScrollY,
      Math.round(
        rentalChargesEl.getBoundingClientRect().top +
          window.scrollY -
          headerHeight -
          4
      )
    )
  );

  clearProgrammaticMonitoring();
  state.isProgrammaticScroll = true;
  state.hasManualIntent = false;
  state.lastManualInputAt = 0;

  if (Math.abs(targetTop - window.scrollY) <= 2) {
    finishProgrammaticScroll();
    return;
  }

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onScrollEnd = () => {
    finishProgrammaticScroll();
  };
  state.programmaticScrollEndHandler = onScrollEnd;
  window.addEventListener('scrollend', onScrollEnd, { once: true });

  let prevY = window.scrollY;
  let hasMoved = false;
  let idleFrames = 0;
  const startedAt = performance.now();

  const monitorCompletion = () => {
    if (!state.isProgrammaticScroll) return;

    const currentY = window.scrollY;
    const delta = Math.abs(currentY - prevY);

    if (delta >= 0.5) {
      hasMoved = true;
      idleFrames = 0;
    } else {
      idleFrames += 1;
    }

    const reachedTarget = Math.abs(currentY - targetTop) <= 2;
    const stoppedAfterMoving = hasMoved && idleFrames >= 6;
    const neverMovedTimeout =
      !hasMoved && performance.now() - startedAt > 350;

    if (reachedTarget || stoppedAfterMoving || neverMovedTimeout) {
      finishProgrammaticScroll();
      return;
    }

    prevY = currentY;
    state.programmaticCancelId = requestAnimationFrame(monitorCompletion);
  };

  window.scrollTo({
    top: targetTop,
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
  });

  state.programmaticCancelId = requestAnimationFrame(monitorCompletion);
}
