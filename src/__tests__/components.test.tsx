import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import App from '../App'
import PollCard from '../components/PollCard'
import ReactionBar from '../components/ReactionBar'
import ScoreHeader from '../components/ScoreHeader'
import VideoCard from '../components/VideoCard'

describe('App Component', () => {
  it('renders without crashing', () => {
    render(<App />)
    expect(document.body).toBeTruthy()
  })
  it('shows sport selector', () => {
    render(<App />)
    const sportSelector = screen.getByRole('combobox', { name: /sport/i })
    expect(sportSelector).toBeInTheDocument()
  })
})

describe('PollCard Component', () => {
  const poll = {
    question: 'Man of the Match?',
    options: [
      { label: 'Messi', votes: 450 },
      { label: 'Ronaldo', votes: 300 },
    ],
    totalVotes: 750
  }
  it('renders poll question', () => {
    render(<PollCard poll={poll} onVote={() => {}} userVoted={null} />)
    expect(screen.getByText('Man of the Match?')).toBeInTheDocument()
  })
  it('renders all options', () => {
    render(<PollCard poll={poll} onVote={() => {}} userVoted={null} />)
    expect(screen.getByText('Messi')).toBeInTheDocument()
    expect(screen.getByText('Ronaldo')).toBeInTheDocument()
  })
  it('calls onVote when option clicked', () => {
    const onVote = vi.fn()
    render(<PollCard poll={poll} onVote={onVote} userVoted={null} />)
    fireEvent.click(screen.getByText('Messi'))
    expect(onVote).toHaveBeenCalledWith('Messi')
  })
  it('disables voting after user has voted', () => {
    render(<PollCard poll={poll} onVote={() => {}} userVoted="Messi" />)
    expect(screen.getByText('Messi').closest('button')).toBeDisabled()
  })
})

describe('ReactionBar Component', () => {
  it('renders all 4 reaction emojis', () => {
    render(<ReactionBar reactions={{ fire: 10, angry: 2, shocked: 5, impressed: 8 }} onReact={() => {}} />)
    expect(screen.getByLabelText(/excited/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/angry/i)).toBeInTheDocument()
  })
  it('calls onReact with correct emoji key', () => {
    const onReact = vi.fn()
    render(<ReactionBar reactions={{ fire: 0, angry: 0, shocked: 0, impressed: 0 }} onReact={onReact} />)
    fireEvent.click(screen.getByLabelText(/excited/i))
    expect(onReact).toHaveBeenCalledWith('fire')
  })
})

describe('ScoreHeader Component', () => {
  it('renders home team name', () => {
    render(<ScoreHeader homeTeam="Real Madrid" awayTeam="Barcelona" homeScore={2} awayScore={1} minute={67} />)
    expect(screen.getByText('Real Madrid')).toBeInTheDocument()
  })
  it('renders current score', () => {
    render(<ScoreHeader homeTeam="Real Madrid" awayTeam="Barcelona" homeScore={2} awayScore={1} minute={67} />)
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
  })
  it('shows match minute', () => {
    render(<ScoreHeader homeTeam="Real Madrid" awayTeam="Barcelona" homeScore={2} awayScore={1} minute={67} />)
    expect(screen.getByText(/67/)).toBeInTheDocument()
  })
})

describe('VideoCard Component', () => {
  const video = {
    id: 'abc123',
    title: 'Amazing Goal Highlights',
    channelTitle: 'Sports Network',
    thumbnail: 'https://img.youtube.com/vi/abc123/mqdefault.jpg',
    viewCount: 125000,
    isLive: false
  }
  it('renders video title', () => {
    render(<VideoCard video={video} />)
    expect(screen.getByText('Amazing Goal Highlights')).toBeInTheDocument()
  })
  it('renders channel name', () => {
    render(<VideoCard video={video} />)
    expect(screen.getByText('Sports Network')).toBeInTheDocument()
  })
  it('shows LIVE badge for live streams', () => {
    render(<VideoCard video={{ ...video, isLive: true }} />)
    expect(screen.getByText(/live/i)).toBeInTheDocument()
  })
  it('watch button links to YouTube', () => {
    render(<VideoCard video={video} />)
    const link = screen.getByRole('link', { name: /watch/i })
    expect(link).toHaveAttribute('href', expect.stringContaining('youtube.com'))
  })
})

// Made with Bob
