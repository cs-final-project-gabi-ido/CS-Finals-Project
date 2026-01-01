import React, { useEffect, useState } from 'react'
import { Card, Button, Form, Row, Col } from 'react-bootstrap'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

// MOCK KEYWORDS: replace with DB fetch later
const KEYWORDS = [
  'keyword tbd 1',
  'keyword tbd 2',
  'keyword tbd 3',
  'keyword tbd 4',
  'keyword tbd 5',
  'keyword tbd 6',
  'keyword tbd 7',
]

export default function TaggerDesign({ tweets = [], taggerId }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selections, setSelections] = useState({})
  const [currentTag, setCurrentTag] = useState(null)
  const [currentKeywords, setCurrentKeywords] = useState([])
  const [message, setMessage] = useState('')

  const current = tweets[currentIndex]

  // Load saved selection when navigating between tweets
  useEffect(() => {
    if (!current) {
      setCurrentTag(null)
      setCurrentKeywords([])
      return
    }
    const saved = selections[current.id]
    setCurrentTag(saved?.tag || null)
    setCurrentKeywords(saved?.keywords || [])
    setMessage('')
  }, [currentIndex, current, selections])

  const toggleKeyword = (kw) => {
    setCurrentKeywords((prev) =>
      prev.includes(kw) ? prev.filter((k) => k !== kw) : [...prev, kw]
    )
  }

  const saveDecision = () => {
    setMessage('')
    if (!currentTag || currentKeywords.length === 0) {
      setMessage('Please select a tag and at least one keyword before saving.')
      return
    }
    setSelections({
      ...selections,
      [current.tweet_id]: { tag: currentTag, keywords: currentKeywords },
    })
    setMessage('Decision saved for this tweet.')
    
    // Auto-advance to next tweet if not at the end
    if (currentIndex < tweets.length - 1) {
      setCurrentIndex((prev) => prev + 1)
    }
  }

  const nextTweet = () => {
    if (currentIndex < tweets.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const prevTweet = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleSubmitAll = async () => {
    if (
      Object.keys(selections).length !== tweets.length ||
      Object.values(selections).some((v) => !v?.tag || !v?.keywords || v.keywords.length === 0)
    ) {
      setMessage('Please complete decisions (tag + at least one keyword) for all tweets before submitting.')
      return
    }
    
    try {
      setMessage('Submitting...')
      
      // For each tweet, for each keyword, POST a tag entry
      for (const [tweetId, decision] of Object.entries(selections)) {
        const tid = parseInt(tweetId)
        const { tag, keywords } = decision
        
        // Fetch current tag state to determine which tagger slot to fill
        const tagRes = await fetch(`${API_BASE}/tags/${tid}`)
        let tagData = null
        if (tagRes.ok) {
          tagData = await tagRes.json()
        }
        
        // Determine if this is first or second tagger
        const isFirstTagger = !tagData || !tagData.first_tagger_id
        
        // For each keyword, create/update tag entry
        for (const keyword of keywords) {
          const payload = {
            tweet_id: tid,
            [isFirstTagger ? 'first_tagger_id' : 'second_tagger_id']: taggerId,
            [isFirstTagger ? 'label_first_tagger' : 'label_second_tagger']: tag,
          }
          
          // If tag exists, PUT; otherwise POST
          const method = tagData ? 'PUT' : 'POST'
          const url = tagData ? `${API_BASE}/tags/${tid}` : `${API_BASE}/tags/`
          
          const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
          
          if (!res.ok) {
            throw new Error(`Failed to submit tag for tweet ${tid}`)
          }
          
          // For subsequent keywords on same tweet, mark as second tagger
          if (isFirstTagger) {
            tagData = await res.json()
          }
        }
      }
      
      setMessage('')
      alert('All taggings submitted successfully!')
      // Reset selections after successful submit
      setSelections({})
      setCurrentIndex(0)
    } catch (err) {
      console.error('Submission error:', err)
      setMessage(`Error submitting: ${err.message}`)
    }
  }

  const progress = tweets.length
    ? Math.round(
        (Object.values(selections).filter((v) => v?.tag && v?.keywords && v.keywords.length > 0).length / tweets.length) *
          100
      )
    : 0

  if (!tweets.length) {
    return (
      <Card className="shadow-sm">
        <Card.Body className="text-center py-5">
          <h5>No tweets available</h5>
          <p className="text-muted mb-0">Tweets will appear here when available (limited to 50).</p>
        </Card.Body>
      </Card>
    )
  }

  return (
    <div>
      {/* Progress bar */}
      <div className="mb-4">
        <div className="d-flex justify-content-between mb-2">
          <span className="fw-bold">Progress</span>
          <span>{Object.keys(selections).length} / {tweets.length}</span>
        </div>
        <div className="progress">
          <div className="progress-bar bg-success" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {currentIndex < tweets.length ? (
        <Row>
          <Col lg={8}>
            <Card className="mb-4 shadow-sm">
              <Card.Header className="bg-light">
                <span className="badge bg-info">Tweet {currentIndex + 1}</span>
                <span className="ms-2 text-muted small">by @{current.tweet_author_name}</span>
              </Card.Header>
              <Card.Body>
                <p className="lead">{current.tweet_content}</p>
                <div className="mt-3">
                  <label className="form-label fw-bold small">Select keywords (multiple allowed):</label>
                  <div className="d-flex flex-wrap">
                    {KEYWORDS.map((kw) => (
                      <Form.Check
                        key={kw}
                        type="checkbox"
                        id={`kw-${current.id}-${kw}`}
                        label={kw}
                        className="me-3 mb-2"
                        checked={currentKeywords.includes(kw)}
                        onChange={() => toggleKeyword(kw)}
                      />
                    ))}
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="shadow-sm sticky-top" style={{ top: '20px' }}>
              <Card.Body>
                <h6 className="mb-3">Your Label</h6>
                <div className="d-grid gap-2">
                  <Button
                    variant={currentTag === 'POSITIVE' ? 'success' : 'outline-success'}
                    size="lg"
                    onClick={() => setCurrentTag('POSITIVE')}
                  >
                    ✓ POSITIVE
                  </Button>
                  <Button
                    variant={currentTag === 'NEGATIVE' ? 'danger' : 'outline-danger'}
                    size="lg"
                    onClick={() => setCurrentTag('NEGATIVE')}
                  >
                    ✗ NEGATIVE
                  </Button>
                  <Button
                    variant={currentTag === 'NOT RELEVANT' ? 'secondary' : 'outline-secondary'}
                    size="lg"
                    onClick={() => setCurrentTag('NOT RELEVANT')}
                  >
                    ○ NOT RELEVANT
                  </Button>
                </div>
                {message && <div className="mt-3 text-danger small">{message}</div>}
                <div className="d-grid gap-2 mt-3">
                  <Button variant="primary" onClick={saveDecision}>Save Decision</Button>
                  <div className="d-flex justify-content-between">
                    <Button variant="outline-secondary" onClick={prevTweet} disabled={currentIndex===0}>Previous</Button>
                    <Button variant="outline-secondary" onClick={nextTweet} disabled={currentIndex===tweets.length-1}>Next</Button>
                  </div>
                  <Button
                    variant="success"
                    onClick={handleSubmitAll}
                    disabled={
                      Object.values(selections).filter((v) => v?.tag && v?.keywords && v.keywords.length > 0).length !==
                      tweets.length
                    }
                  >
                    Submit All Taggings
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        <Card className="shadow-sm">
          <Card.Body className="text-center py-5">
            <h4>All tweets tagged!</h4>
            <p className="text-muted">You have labeled all {tweets.length} tweets.</p>
            <Button
              variant="success"
              size="lg"
              onClick={handleSubmitAll}
              disabled={
                Object.values(selections).filter((v) => v?.tag && v?.keywords && v.keywords.length > 0).length !==
                tweets.length
              }
            >
              Submit All Taggings
            </Button>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}