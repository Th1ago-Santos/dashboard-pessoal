import {useId, useLayoutEffect, useRef, type ReactNode, type KeyboardEvent} from 'react'
import {X} from 'lucide-react'

const focusable = 'button:not(:disabled), a[href], input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

/** Native modal top layer provides an inert background, including nested dialogs. */
export function Modal({title, children, close}: {title: string; children: ReactNode; close: () => void}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useLayoutEffect(() => {
    const dialog = ref.current!
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog.showModal()
    // An explicit preferred field wins over the close button.
    dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus({preventScroll: true})
    return () => {
      if (dialog.open) dialog.close()
      if (opener?.isConnected && !opener.closest('dialog:not([open])')) {
        opener.focus({preventScroll: true})
      }
    }
  }, [])

  function keepFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return
    const controls = [...event.currentTarget.querySelectorAll<HTMLElement>(focusable)]
      .filter(el => el.tabIndex >= 0 && el.getClientRects().length > 0 && !el.closest('[inert]'))
    const first = controls[0], last = controls.at(-1)
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return <dialog ref={ref} className="overlay" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); close() }}
    onClick={event => { if (event.target === event.currentTarget) close() }}
    onKeyDown={keepFocus}>
    <section className="modal">
      <header className="section-title">
        <h2 id={titleId}>{title}</h2>
        <button type="button" aria-label="Fechar" className="icon-button" onClick={close}><X aria-hidden="true"/></button>
      </header>
      {children}
    </section>
  </dialog>
}
