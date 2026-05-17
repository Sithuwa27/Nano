
"use client"

import { useEffect } from "react"

/**
 * A safety component that ensures the document body remains interactive
 * when no modals or dialogs are active. This fixes issues where Radix UI
 * or ShadCN components might leave a stuck 'pointer-events: none' or 
 * 'overflow: hidden' style on the body element.
 */
export function PointerEventsCleanup() {
  useEffect(() => {
    const cleanup = () => {
      // Check for any open Radix-based modal elements in the DOM
      const hasOpenModal = !!document.querySelector('[data-state="open"], [role="dialog"], [role="alertdialog"], .fixed.inset-0.z-50');
      
      if (!hasOpenModal) {
        // Forcefully reset body styles if they appear stuck
        if (document.body.style.pointerEvents === 'none') {
          document.body.style.pointerEvents = 'auto'
        }
        if (document.body.style.overflow === 'hidden') {
          document.body.style.overflow = ''
        }
        
        // Remove any stray overlays that might be lingering
        const overlays = document.querySelectorAll('[data-state="closed"]');
        overlays.forEach(overlay => {
          if (overlay.classList.contains('bg-black/80') || overlay.classList.contains('backdrop-blur-sm')) {
            overlay.remove();
          }
        });
      }
    }

    // Observe body style changes and DOM mutations
    const observer = new MutationObserver(cleanup)
    observer.observe(document.body, { 
      attributes: true, 
      attributeFilter: ['style', 'class'] 
    })
    
    // Also check on a periodic interval as a fail-safe
    const interval = setInterval(cleanup, 1000)

    return () => {
      observer.disconnect()
      clearInterval(interval)
    }
  }, [])

  return null
}
