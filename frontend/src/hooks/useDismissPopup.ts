import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export function useDismissPopup(
  open: boolean,
  setOpen: (value: boolean) => void,
  popupId: string
) {
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();

  // Close when navigating to another page.
  useEffect(() => {
    setOpen(false);
  }, [
    location.pathname,
    location.search,
    location.hash,
    setOpen
  ]);

  useEffect(() => {
    if (!open) return;

    // Close other floating popups.
    window.dispatchEvent(
      new CustomEvent('ravitech:popup-open', {
        detail: popupId
      })
    );

    function handleOutside(event: PointerEvent) {
      if (
        ref.current &&
        event.target instanceof Node &&
        !ref.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    function handleOtherPopup(event: Event) {
      const customEvent = event as CustomEvent<string>;

      if (customEvent.detail !== popupId) {
        setOpen(false);
      }
    }

    document.addEventListener(
      'pointerdown', handleOutside, true
    );

    document.addEventListener(
      'keydown', handleEscape
    );

    window.addEventListener(
      'ravitech:popup-open', handleOtherPopup
    );

    return () => {
      document.removeEventListener(
        'pointerdown', handleOutside, true
      );

      document.removeEventListener(
        'keydown', handleEscape
      );

      window.removeEventListener(
        'ravitech:popup-open', handleOtherPopup
      );
    };
  }, [open, setOpen, popupId]);

  return ref;
}
