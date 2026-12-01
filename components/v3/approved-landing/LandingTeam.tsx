import type { LandingCopy } from '@/dictionaries'
import Image from 'next/image'
import { Arrow } from '../Arrow'
import styles from './LandingTeam.module.css'
import Link from '@/components/routing/SiteLink'

/** `teamPages`: people whose /team/<slug> page exists; only their names link (English pages, so hreflang on translated homes). */
export function LandingTeam({ copy, teamPages = [], language = 'en' }: { copy: LandingCopy; teamPages?: string[]; language?: string }) {
  const team = [
    {
      slug: 'matteo-spinosa',
      name: 'Matteo Spinosa',
      role: copy.founderAndCeo,
      description: copy.matteoBio,
      portrait: 'matteo-spinosa.webp',
    },
    {
      slug: 'reza-jahankohan',
      name: 'Reza Jahankohan',
      role: copy.cto,
      description: copy.rezaBio,
      portrait: 'reza-jahankohan.webp',
    },
    {
      slug: 'fardin-vahdat',
      name: 'Fardin Vahdat',
      role: copy.frontendEngineer,
      description: copy.fardinBio,
      portrait: 'fardin-vahdat.webp',
    },
    {
      slug: 'dusan-sekulic',
      name: 'Dusan Sekulic',
      role: copy.backendDeveloper,
      description: copy.dusanBio,
      portrait: 'dusan-sekulic.jpg',
    },
  ]
  return (
    <section className={`team-section team-carousel ${styles.section}`} id="team" aria-labelledby="team-title" aria-roledescription={copy.carousel}>
      <div className={styles.header}>
        <h2 className={styles.heading} id="team-title">{copy.meetTheTeam}</h2>
        <div className={`team-navigation ${styles.controls}`} role="group" aria-label={copy.teamCarouselControls} hidden>
          <button className={styles.control} type="button" data-team-direction="-1" aria-label={copy.previousProfile} aria-controls="team-profiles">
            <Arrow className="rotate-180" />
          </button>
          <button className={styles.control} type="button" data-team-direction="1" aria-label={copy.nextProfile} aria-controls="team-profiles">
            <Arrow />
          </button>
        </div>
      </div>
      <div className={`team-window ${styles.viewport}`} id="team-profiles" role="group" tabIndex={0} aria-label={copy.teamProfiles}>
        <ul className={`team-track ${styles.track}`} role="list">
          {team.map(member => (
            <li className={styles.card} key={member.name}>
              <Image
                alt=""
                className={styles.portrait}
                src={`/images/v3/team/${member.portrait}`}
                width={256}
                height={256}
                loading="lazy"
                unoptimized
              />
              <div>
                <h3 className={styles.name}>{teamPages.includes(member.slug) ? <Link href={`/team/${member.slug}`} hrefLang={language === 'en' ? undefined : 'en'} className="hover:underline">{member.name}</Link> : member.name}</h3>
                <p className={styles.role}>{member.role}</p>
              </div>
              <p className={styles.description}>{member.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
