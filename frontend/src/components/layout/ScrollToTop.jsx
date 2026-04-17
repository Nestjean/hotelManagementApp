// src/components/layout/ScrollToTop.jsx
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname } = useLocation()
  const prevPathname = useRef(pathname)

  useEffect(() => {
    // S'assurer que le scroll ne se déclenche qu'à un changement de route
    // et non lors du chargement initial ou du retour en arrière
    if (prevPathname.current !== pathname) {
      // Utiliser requestAnimationFrame pour s'assurer que le DOM est prêt
      requestAnimationFrame(() => {
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: 'instant'
        })
      })
      
      prevPathname.current = pathname
    }
  }, [pathname])

  return null
}