import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { LangKey } from '@/lib/language'
import type { PublicTool } from './ToolCard'

vi.mock('next/link', () => ({
  default: ({ children, href, className, ...rest }: any) => (
    <a href={href} className={className} {...rest}>
      {children}
    </a>
  ),
}))

import ToolGrid from './ToolGrid'
import ToolCard from './ToolCard'

const sampleTools: PublicTool[] = [
  {
    id: 'tool-1',
    title: 'BaseX',
    intro: 'Browser-based Base encoding & decoding toolkit.',
    url: 'https://basex.huable.xyz',
  },
  {
    id: 'tool-2',
    title: 'HashX',
    intro: 'Fast privacy-first hash toolkit in browser.',
    url: 'https://hashx.huable.xyz',
  },
]

const lang: LangKey = 'en'

describe('ToolGrid', () => {
  it('renders a grid of ToolCards for provided tools', () => {
    const { container } = render(<ToolGrid tools={sampleTools} lang={lang} />)

    const grid = container.querySelector('div.grid')
    expect(grid).toBeTruthy()
    expect(grid?.className).toContain('grid-cols-1')
    expect(grid?.className).toContain('sm:grid-cols-2')

    expect(screen.getByText('BaseX')).toBeInTheDocument()
    expect(screen.getByText('HashX')).toBeInTheDocument()
    expect(screen.getByText(/Browser-based Base encoding/)).toBeInTheDocument()
    expect(screen.getByText(/Fast privacy-first hash/)).toBeInTheDocument()
  })
})

describe('ToolCard', () => {
  it('renders title, intro, and launch label without a detail link', () => {
    const { container } = render(<ToolCard tool={sampleTools[0]} lang={lang} />)

    expect(screen.getByRole('heading', { name: 'BaseX' })).toBeInTheDocument()
    expect(screen.getByText(/Browser-based Base encoding/)).toBeInTheDocument()
    expect(screen.getByText('Launch Tool')).toBeInTheDocument()
    expect(container.querySelector('a[href="/en/tools/tool-1/"]')).toBeNull()
    expect(screen.queryByText('Learn More →')).toBeNull()
  })

  it('includes external launch anchor with correct url and attributes', () => {
    const { container } = render(<ToolCard tool={sampleTools[0]} lang={lang} />)
    const external = container.querySelector('a[href="https://basex.huable.xyz"][target="_blank"]')
    expect(external).toBeTruthy()
    expect(external?.getAttribute('rel')).toContain('noopener')
  })
})
