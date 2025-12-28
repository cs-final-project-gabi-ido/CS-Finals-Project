import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Button, ButtonGroup, Alert } from 'react-bootstrap'
import AdminDesign1 from '../components/admin/AdminDesign1'
import AdminDesign2 from '../components/admin/AdminDesign2'
import './AdminPage.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''
const BATCH_LIMIT = 50

export default function AdminPage({ user, onLogout }) {
  const navigate = useNavigate()
  const [design, setDesign] = useState(1)
  const [conflicts, setConflicts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

  useEffect(() => {
    const fetchConflicts = async () => {
      try {
        setLoading(true)
        setError('')
        const [tagsRes, tweetsRes, taggersRes] = await Promise.all([
          fetch(`${API_BASE}/tags/`),
          fetch(`${API_BASE}/tweets/`),
          fetch(`${API_BASE}/taggers/`),
        ])

        if (!tagsRes.ok || !tweetsRes.ok || !taggersRes.ok) {
          throw new Error('API request failed')
        }

        const [tags, tweets, taggers] = await Promise.all([
          tagsRes.json(),
          tweetsRes.json(),
          taggersRes.json(),
        ])

        const tweetMap = new Map(
          (tweets || []).map((t) => [t.tweet_id, t])
        )
        const taggerMap = new Map(
          (taggers || []).map((t) => [t.tagger_id, t])
        )

        const detectedConflicts = (tags || [])
          .filter((tag) => tag.label_first_tagger && tag.label_second_tagger && tag.label_first_tagger !== tag.label_second_tagger)
          .slice(0, BATCH_LIMIT)
          .map((tag) => {
            const tweet = tweetMap.get(tag.tweet_id) || {}
            const tagger1 = taggerMap.get(tag.first_tagger_id)
            const tagger2 = taggerMap.get(tag.second_tagger_id)
            return {
              tweetId: tag.tweet_id,
              content: tweet.tweet_content || 'No content available',
              author: tweet.tweet_author_name || 'Unknown',
              tagger1: {
                id: tag.first_tagger_id,
                name: tagger1?.tagger_name || `Tagger ${tag.first_tagger_id ?? '?'}`,
                tag: tag.label_first_tagger,
                keyword: 'keyword TBD',
              },
              tagger2: {
                id: tag.second_tagger_id,
                name: tagger2?.tagger_name || `Tagger ${tag.second_tagger_id ?? '?'}`,
                tag: tag.label_second_tagger,
                keyword: 'keyword TBD',
              },
            }
          })

        setConflicts(detectedConflicts)
      } catch (err) {
        console.error('Failed to load conflicts', err)
        setError('Failed to load conflicts from API')
      } finally {
        setLoading(false)
      }
    }

    fetchConflicts()
  }, [])

  return (
    <div className="admin-page-bg">
      <Container fluid className="py-4">
        {/* Header with logout and design toggle */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="mb-0">Admin Oversight</h2>
            <p className="text-muted mb-0">Resolve tagging conflicts and make final decisions</p>
          </div>
          <div className="d-flex gap-3 align-items-center">
            <div>
              <label className="form-label small mb-1">Design</label>
              <ButtonGroup size="sm">
                <Button
                  variant={design === 1 ? 'dark' : 'light'}
                  onClick={() => setDesign(1)}
                  className="border"
                >
                  Design 1
                </Button>
                <Button
                  variant={design === 2 ? 'dark' : 'light'}
                  onClick={() => setDesign(2)}
                  className="border"
                >
                  Design 2
                </Button>
              </ButtonGroup>
            </div>
            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* Design content */}
        {design === 1 && <AdminDesign1 conflicts={conflicts} loading={loading} />}
        {design === 2 && <AdminDesign2 conflicts={conflicts} loading={loading} />}
      </Container>
    </div>
  )
}
