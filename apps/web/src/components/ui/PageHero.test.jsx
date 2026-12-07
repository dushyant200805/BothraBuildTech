import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import PageHero from './PageHero.jsx'

describe('PageHero', () => {
  it('renders eyebrow, title, description and illustrative caption with scroll animation wrappers', () => {
    const { container } = render(
      <PageHero
        eyebrow="Our Story"
        title="Building with clarity."
        description="A considered beginning for Bothra Buildtech."
        image="/test-hero.jpg"
      />
    )

    expect(screen.getByText('Our Story')).toBeInTheDocument()
    expect(screen.getByText('Building with clarity.')).toBeInTheDocument()
    expect(screen.getByText('A considered beginning for Bothra Buildtech.')).toBeInTheDocument()
    expect(screen.getByText('Illustrative image')).toBeInTheDocument()

    // Media & animated elements
    const mediaContainer = container.querySelector('.page-hero__media')
    expect(mediaContainer).toBeInTheDocument()

    const bgImage = container.querySelector('.page-hero__bg-image')
    expect(bgImage).toBeInTheDocument()
    expect(bgImage).toHaveStyle({ backgroundImage: 'url(/test-hero.jpg)' })

    const content = container.querySelector('.page-hero__content')
    expect(content).toBeInTheDocument()

    const bottomFeather = container.querySelector('.page-hero__bottom-feather')
    expect(bottomFeather).toBeInTheDocument()
  })

  it('supports compact size modifier', () => {
    const { container } = render(
      <PageHero
        eyebrow="Business Directory"
        title="Distinct identities."
        size="compact"
      />
    )

    const hero = container.querySelector('.page-hero')
    expect(hero).toHaveClass('page-hero--compact')
  })

  it('renders primary and secondary action buttons dynamically when configured', () => {
    const { container } = render(
      <MemoryRouter>
        <PageHero
          title="Dynamic Hero"
          buttonLabel="Explore projects"
          buttonUrl="/projects"
          secondaryBtnLabel="Discover our story"
          secondaryBtnUrl="/about-us"
        />
      </MemoryRouter>
    )

    const primaryBtn = screen.getByRole('link', { name: 'Explore projects' })
    expect(primaryBtn).toBeInTheDocument()
    expect(primaryBtn).toHaveAttribute('href', '/projects')

    const secondaryBtn = screen.getByRole('link', { name: 'Discover our story' })
    expect(secondaryBtn).toBeInTheDocument()
    expect(secondaryBtn).toHaveAttribute('href', '/about-us')
    expect(secondaryBtn).toHaveClass('button--outline')

    const heroActions = container.querySelector('.hero-actions')
    expect(heroActions).toBeInTheDocument()
  })

  it('handles external URLs as secure external links', () => {
    render(
      <MemoryRouter>
        <PageHero
          title="External Link Hero"
          primaryBtnLabel="Visit External"
          primaryBtnUrl="https://example.com"
        />
      </MemoryRouter>
    )

    const link = screen.getByRole('link', { name: 'Visit External' })
    expect(link).toHaveAttribute('href', 'https://example.com')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
