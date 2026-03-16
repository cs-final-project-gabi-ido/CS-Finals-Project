import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Button, Alert } from 'react-bootstrap'
import AdminDesign from '../components/admin/AdminDesign'
import './AdminPage.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''
const BATCH_LIMIT = 50

export default function AdminPage({ user, onLogout }) {
  const navigate = useNavigate()
  const [conflicts, setConflicts] = useState([])
  const [batchStats, setBatchStats] = useState({ total: 0, resolved: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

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

      const normalizeKeywords = (arr = []) => Array.from(
        new Set((arr || []).filter(Boolean).map((k) => k.trim()).filter(Boolean))
      ).sort()
      const keywordsMatch = (a = [], b = []) => {
        const normA = normalizeKeywords(a)
        const normB = normalizeKeywords(b)
        return JSON.stringify(normA) === JSON.stringify(normB)
      }

      const conflictBatch = (tags || [])
        .filter((tag) => {
          const hasConflict = tag.label_first_tagger && tag.label_second_tagger && tag.label_first_tagger !== tag.label_second_tagger
          const hasUnsure = tag.label_first_tagger === 'UNSURE' || tag.label_second_tagger === 'UNSURE'
          const hasKeywordConflict =
            tag.label_first_tagger === 'POSITIVE' &&
            tag.label_second_tagger === 'POSITIVE' &&
            !keywordsMatch(tag.keywords_tagger_1, tag.keywords_tagger_2)

          return hasConflict || hasUnsure || hasKeywordConflict
        })
        .slice(0, BATCH_LIMIT)

      const resolvedCount = conflictBatch.filter((tag) => !!tag.expert_tag).length
      setBatchStats({ total: conflictBatch.length, resolved: resolvedCount })

      const detectedConflicts = conflictBatch
        .filter((tag) => !tag.expert_tag)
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
              keywords: tag.keywords_tagger_1 || [],
            },
            tagger2: {
              id: tag.second_tagger_id,
              name: tagger2?.tagger_name || `Tagger ${tag.second_tagger_id ?? '?'}`,
              tag: tag.label_second_tagger,
              keywords: tag.keywords_tagger_2 || [],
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

  useEffect(() => {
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
            <Button type="button" variant="outline-primary" size="sm" onClick={() => navigate("/admin/analytics")} >analytics</Button>
            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* Design content */}
        <AdminDesign
          conflicts={conflicts}
          loading={loading}
          adminId={user?.id}
          batchStats={batchStats}
          onRefresh={fetchConflicts}
        />
      </Container>
    </div>
  )
}
