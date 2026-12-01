'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Container } from '@/components/layout/Container'
import { Logo } from '@/components/layout/Logo'
import Link from '@/components/routing/SiteLink'
import { site } from '@/lib/site'
import { navigationGroups, navigationShortcuts, type NavigationGroup, type NavigationItem } from '@/lib/v3-publication'
import { LanguageSelector } from '@/components/localization/LanguageSelector'
import { languages, type Language } from '@/lib/languages'
import type { ChromeLabels } from './Chrome'
import { Arrow } from './Arrow'
import styles from './SiteHeader.module.css'

const HOVER_OPEN_DELAY = 250
const HOVER_CLOSE_DELAY = 300

type OpenMenu = { id: string; source: 'hover' | 'press' }

const icons: Record<string, string> = {
  product: 'M4 17h16M6 13V9m6 4V4m6 9V7',
  who: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M21 19v-1a4 4 0 0 0-3-3.87M16 4.13a3 3 0 0 1 0 5.74',
  tools: 'M6 3h12v18H6zM9 7h6m-6 5h.01m3 0h.01m3 0h.01m-6 4h.01m3 0h.01m3 0h.01',
  data: 'M4 18h16M5 14l4-4 4 2 5-6',
  learn: 'M12 6a7 7 0 0 0-8-1v13a7 7 0 0 1 8 1 7 7 0 0 1 8-1V5a7 7 0 0 0-8 1zm0 0v13',
}

const navigationCtas: Record<string, string> = {
  '/for/miners': 'planner',
  '/for/funds': 'institutions',
  '/markets': 'institutions',
  '/tools/hedge-planner': 'planner',
  '/docs/smart-contracts': 'evidence',
  '/resources': 'resources',
  '/learn/difficulty-exposure': 'tutorial',
  '/tools': 'calculator',
  '/tools/difficulty-exposure': 'calculator',
}

function Chevron() {
  return <svg className={styles.chevron} aria-hidden="true" viewBox="0 0 16 16" fill="none">
    <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

export function SiteHeader({ pathname, isLanding, language, labels, translate }: {
  pathname: string; isLanding: boolean; language: Language; labels: ChromeLabels; translate: (text: string) => string
}) {
  const groups = navigationGroups
  const [openMenu, setOpenMenu] = useState<OpenMenu | null>(null)
  const hoverTimer = useRef<number | undefined>(undefined)
  const [mobileOpen, setMobileOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const desktopNavigation = useRef<HTMLElement>(null)
  const mobileToggle = useRef<HTMLButtonElement>(null)
  const mobileContent = useRef<HTMLDivElement>(null)
  const groupButtons = useRef<Record<string, HTMLButtonElement | null>>({})

  const cancelHover = useCallback(() => {
    window.clearTimeout(hoverTimer.current)
  }, [])

  const closeNavigation = useCallback(() => {
    cancelHover()
    setOpenMenu(null)
    setMobileOpen(false)
  }, [cancelHover])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      const outsideDesktop = !desktopNavigation.current?.contains(target)
      if (outsideDesktop || event.pointerType !== 'mouse') cancelHover()
      if (outsideDesktop) setOpenMenu(null)
      if (!header.current?.contains(target)) setMobileOpen(false)
    }
    desktop.addEventListener('change', closeNavigation)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      cancelHover()
      desktop.removeEventListener('change', closeNavigation)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [cancelHover, closeNavigation])

  useEffect(() => {
    closeNavigation()
  }, [pathname, closeNavigation])

  useEffect(() => {
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      cancelHover()
      if (!openMenu) return
      event.preventDefault()
      setOpenMenu(null)
      // A hover can open the menu while focus is elsewhere on the page.
      if (document.getElementById('v3-navigation-' + openMenu.id)?.contains(document.activeElement)) {
        groupButtons.current[openMenu.id]?.focus()
      }
    }
    document.addEventListener('keydown', dismissOnEscape)
    return () => document.removeEventListener('keydown', dismissOnEscape)
  }, [cancelHover, openMenu])

  const openOnHover = (id: string) => {
    cancelHover()
    if (openMenu?.id === id) return
    hoverTimer.current = window.setTimeout(() => {
      // Pointer movement must not hide a link someone is using with the keyboard.
      if (!document.activeElement?.closest('[data-desktop-panel]')) {
        setOpenMenu({ id, source: 'hover' })
      }
    }, HOVER_OPEN_DELAY)
  }

  const closeAfterHover = () => {
    cancelHover()
    hoverTimer.current = window.setTimeout(() => {
      const hasPanelFocus = !!document.activeElement?.closest('[data-desktop-panel]')
      setOpenMenu(menu => menu?.source === 'hover' && !hasPanelFocus ? null : menu)
    }, HOVER_CLOSE_DELAY)
  }

  // Every page these links reach is in English. On a translated homepage, say so.
  const linkLang = language === 'en' ? undefined : 'en'

  const current = (href: string) => pathname === href
  const active = (href: string) => current(href) || pathname.startsWith(href + '/')

  const renderLink = (item: NavigationItem, arrow = false) => (
    <Link
      href={item.href}
      hrefLang={linkLang}
      className={styles.item}
      data-v3-cta={navigationCtas[item.href]}
      data-v3-placement="header"
      aria-current={current(item.href) ? 'page' : undefined}
      onClick={closeNavigation}
      onNavigate={() => {
        const [path, hash] = item.href.split('#')
        if (hash && path === pathname) document.getElementById(hash)?.focus({ preventScroll: true })
      }}
    >
      {translate(item.label)}{arrow && <Arrow />}
    </Link>
  )

  const renderItems = (items: readonly NavigationItem[]) => (
    <ul className={styles.items}>
      {items.map(item => <li key={item.href}>{renderLink(item)}</li>)}
    </ul>
  )

  return (
    <header
      ref={header}
      className={styles.header}
      data-homepage={isLanding || undefined}
      onBlur={event => {
        // Touch browsers can blur to null before dispatching a link click.
        // Outside pointer presses already close the drawer; only a known
        // keyboard focus destination should close it here.
        if (mobileOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMobileOpen(false)
      }}
      onKeyDown={event => {
        if (event.key !== 'Escape' || !mobileOpen) return
        event.preventDefault()
        setMobileOpen(false)
        mobileToggle.current?.focus()
      }}
    >
      <Container className={styles.bar}>
        <Logo href={language === 'en' ? '/' : languages[language].path} className="w-[88px] min-[375px]:w-[104px] lg:w-[110px]" />
        <nav ref={desktopNavigation} className={styles.desktop} aria-label={labels.main}>
          <ul className={styles.triggers}>
            {groups.map(group => {
              const expanded = openMenu?.id === group.id
              const panelId = 'v3-navigation-' + group.id
              return (
                <li
                  key={group.id}
                  onPointerEnter={event => {
                    if (event.pointerType === 'mouse') openOnHover(group.id)
                  }}
                  onPointerLeave={event => {
                    if (event.pointerType === 'mouse') closeAfterHover()
                  }}
                  onBlur={event => {
                    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                      setOpenMenu(menu => menu?.id === group.id ? null : menu)
                    }
                  }}
                >
                  <button
                    ref={element => { groupButtons.current[group.id] = element }}
                    type="button"
                    className={styles.trigger}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    data-active={group.sections.some(section => section.items.some(item => active(item.href))) || undefined}
                    onClick={() => {
                      cancelHover()
                      setOpenMenu(expanded ? null : { id: group.id, source: 'press' })
                    }}
                  >
                    {translate(group.label)}<Chevron />
                  </button>
                  <div className={styles.panel} id={panelId} data-desktop-panel hidden={!expanded} inert={!expanded}>
                    <div className={styles.columns}>
                      {group.sections.map(section => (
                        <div key={translate(section.label)}>
                          <p className={styles.sectionLabel}>{translate(section.label)}</p>
                          {renderItems(section.items.filter(item => item.href !== group.feature.item.href))}
                        </div>
                      ))}
                    </div>
                    <div className={styles.feature}>
                      <p className={styles.sectionLabel}>{translate(group.feature.kicker)}</p>
                      <p className={styles.featureTitle}>{translate(group.feature.title)}</p>
                      <p className={styles.featureDescription}>{translate(group.feature.description)}</p>
                      {renderLink(group.feature.item, true)}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className={styles.actions}>
          <LanguageSelector language={language} label={labels.language} />
          <Link href="/contact" hrefLang={linkLang} className={styles.contactLink} data-v3-cta="contact" data-v3-placement="header">{labels.contact}</Link>
          <a href={site.appUrl} className={styles.app} data-v3-cta="app" data-v3-placement="header">{labels.enterApp} <Arrow diagonal /></a>
          <button
            ref={mobileToggle}
            type="button"
            className={styles.mobileToggle}
            aria-label={mobileOpen ? labels.closeNavigation : labels.openNavigation}
            aria-expanded={mobileOpen}
            aria-controls="v3-mobile-menu"
            onClick={() => {
              if (!mobileOpen && mobileContent.current) {
                mobileContent.current.scrollTop = 0
                mobileContent.current.querySelectorAll('details[open]').forEach(group => group.removeAttribute('open'))
              }
              setMobileOpen(!mobileOpen)
            }}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path className={styles.menuLineTop} d="M4 12h16" />
              <path className={styles.menuLineMiddle} d="M4 12h16" />
              <path className={styles.menuLineBottom} d="M4 12h16" />
            </svg>
          </button>
        </div>
      </Container>

      <nav className={styles.mobile} id="v3-mobile-menu" aria-label={labels.main} hidden={!mobileOpen} inert={!mobileOpen}>
        <div ref={mobileContent} className={styles.mobileContent}>
          <MobileGroups labels={labels} translate={translate} linkLang={linkLang} groups={groups} renderLink={renderLink} renderItems={renderItems} />
        </div>
      </nav>
    </header>
  )
}

function MobileGroups({
  groups, renderLink, renderItems, labels, translate, linkLang,
}: {
  labels: ChromeLabels
  translate: (text: string) => string
  linkLang?: string
  groups: readonly NavigationGroup[]
  renderLink: (item: NavigationItem, arrow?: boolean) => ReactNode
  renderItems: (items: readonly NavigationItem[]) => ReactNode
}) {
  return <>
    <p className={styles.drawerTitle}>{labels.browseDoefin}</p>
    <div className={styles.shortcuts}>{navigationShortcuts().map(item => (
      <div key={item.href}>{renderLink(item, true)}</div>
    ))}</div>
    <div className={styles.mobileGroups}>
      {groups.map(group => (
        <details key={group.id} name="v3-mobile-groups">
          <summary>
            <span className={styles.groupIcon}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d={icons[group.id]} />
              </svg>
            </span>
            <span className={styles.groupLabel}>
              <span>{translate(group.label)}</span><span>{translate(group.description)}</span>
            </span>
            <Chevron />
          </summary>
          <div className={styles.mobileLinks}>
            {group.sections.map(section => <div key={translate(section.label)}>
              {group.sections.length > 1 && <p className={styles.sectionLabel}>{translate(section.label)}</p>}
              {renderItems(section.items)}
            </div>)}
          </div>
        </details>
      ))}
    </div>
    <Link className={styles.contact} href="/contact" hrefLang={linkLang}>{labels.contact} <Arrow /></Link>
  </>
}
