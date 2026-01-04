import React, { useEffect, useState } from 'react'
import { Card, Button, Badge, Row, Col, Form, Alert, Spinner } from 'react-bootstrap'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export default function AdminDesign({ conflicts = [], loading = false }) {
  const [decisions, setDecisions] = useState({})
  const [currentIdx, setCurrentIdx] = useState(0)
  const [currentTag, setCurrentTag] = useState(null)
  const [currentKeywords, setCurrentKeywords] = useState([])
  const [message, setMessage] = useState('')
  const [keywords, setKeywords] = useState([])
  const [loadingKeywords, setLoadingKeywords] = useState(true)

  // Fetch keywords from API on mount
  useEffect(() => {
    const fetchKeywords = async () => {
      try {
        const res = await fetch(`${API_BASE}/keywords/`)
        if (res.ok) {
          const data = await res.json()
          setKeywords(data)
        } else {
          console.error('Failed to fetch keywords')
        }
      } catch (err) {
        console.error('Error fetching keywords:', err)
      } finally {
        setLoadingKeywords(false)
      }
    }
    fetchKeywords()
  }, [])

  const current = conflicts[currentIdx]

  useEffect(() => {
    const saved = decisions[current?.tweetId]
    setCurrentTag(saved?.tag || null)
    setCurrentKeywords(saved?.keywords || [])
    setMessage('')
  }, [currentIdx, current, decisions])

  const toggleKeyword = (wordId) => {
    setCurrentKeywords((prev) => (prev.includes(wordId) ? prev.filter((id) => id !== wordId) : [...prev, wordId]))
  }

  const saveDecision = () => {
    setMessage('')
    if (!currentTag) {
      setMessage('Please choose a tag.')
      return
    }
    // Keywords are required only for POSITIVE tags
    if (currentTag === 'POSITIVE' && currentKeywords.length === 0) {
      setMessage('Please select at least one keyword for POSITIVE tags.')
      return
    }
    setDecisions({
      ...decisions,
      [current.tweetId]: { tag: currentTag, keywords: currentKeywords },
    })
    setMessage('Decision saved.')
    
    // Auto-advance to next conflict if not at the end
    if (currentIdx < conflicts.length - 1) {
      setCurrentIdx((prev) => prev + 1)
    }
  }

  const submitAll = async () => {
    // Check all conflicts have decisions with tags
    if (Object.keys(decisions).length !== conflicts.length) {
      alert('Please make decisions for all conflicts before submitting.')
      return
    }
    // Check POSITIVE tags have keywords
    const invalidPositive = Object.values(decisions).some(
      (v) => !v?.tag || (v.tag === 'POSITIVE' && (!v.keywords || v.keywords.length === 0))
    )
    if (invalidPositive) {
      alert('Please select at least one keyword for all POSITIVE tags.')
      return
    }
    
    try {
      setMessage('Submitting admin decisions...')
      
      // For each tweet, POST tag entry and then keywords to words_in_tweets
      for (const [tweetId, decision] of Object.entries(decisions)) {
        const tid = parseInt(tweetId)
        const { tag, keywords } = decision
        
        // POST tag entry (admin override replaces existing)
        const tagPayload = {
          tweet_id: tid,
          // Admin doesn't assign to tagger slots, just sets the correct tag
          // Backend will handle admin override logic
          // MOCK - deal with assigning to correct field later
          label_first_tagger: tag,
        }
        
        const tagRes = await fetch(`${API_BASE}/tags/${tid}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tagPayload),
        })
        
        if (!tagRes.ok) {
          console.warn(`Warning: Failed to update tag for tweet ${tid}, continuing...`)
        }
        
        // POST each keyword (word_id) to words_in_tweets
        for (const wordId of keywords) {
          const wordPayload = {
            tweet_id: tid,
            word_id: wordId,
          }
          
          const wordRes = await fetch(`${API_BASE}/words_in_tweets/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(wordPayload),
          })
          
          if (!wordRes.ok) {
            console.warn(`Warning: Failed to link word ${wordId} to tweet ${tid}, continuing...`)
          }
        }
      }
      
      // MOCK: Log override decisions (in future will have proper override endpoint)
      const overrideLog = Object.entries(decisions).map(([tweetId, decision]) => ({
        tweet_id: parseInt(tweetId),
        tag: decision.tag,
        keywords: decision.keywords,
        timestamp: new Date().toISOString(),
      }))
      
      console.log('Admin overrides being logged:', overrideLog)
      
      // MOCK API POST to log overrides (endpoint TBD)
      await fetch(`${API_BASE}/tags/log-override`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(overrideLog),
      }).catch((err) => {
        console.warn('Override logging endpoint not yet available:', err)
      })
      
      setMessage('')
      alert('Admin decisions submitted and logged!')
      setDecisions({})
      setCurrentIdx(0)
    } catch (err) {
      console.error('Submission error:', err)
      setMessage(`Error submitting: ${err.message}`)
    }
  }

  const progress = conflicts.length
    ? Math.round(
        (Object.values(decisions).filter((v) => v?.tag && v?.keywords && v.keywords.length > 0).length / conflicts.length) *
          100
      )
    : 0

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
        <p className="mt-3 text-muted">Loading conflicts...</p>
      </div>
    )
  }

  if (!conflicts.length) {
    return (
      <Card className="shadow-sm">
        <Card.Body className="text-center py-5">
          <h5>No conflicts found</h5>
          <p className="text-muted mb-0">All taggers agree or no tags available yet (limited to 50).</p>
        </Card.Body>
      </Card>
    )
  }

  return (
    <div>
      {/* Progress */}
      <div className="mb-4">
        <div className="d-flex justify-content-between mb-2">
          <span className="fw-bold">Resolved</span>
          <span>{Object.keys(decisions).length} / {conflicts.length}</span>
        </div>
        <div className="progress">
          <div className="progress-bar bg-primary" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {currentIdx < conflicts.length ? (
        <Row>
          <Col lg={8}>
            <Card className="mb-4 shadow-sm">
              <Card.Header className="bg-light">
                <span className="badge bg-primary">Tweet {current.tweetId}</span>
                <span className="ms-2 text-muted small">by @{current.author}</span>
              </Card.Header>
              <Card.Body>
                <p className="lead">{current.content}</p>

                <hr />

                {/* Tagger 1 vs Tagger 2 */}
                <h6 className="mb-3">Conflicting Tags from Taggers:</h6>
                <Row>
                  <Col md={6}>
                    <Card className="border-warning mb-3">
                      <Card.Header className="bg-warning bg-opacity-10">
                        <strong>{current.tagger1.name}</strong>
                      </Card.Header>
                      <Card.Body>
                        <div className="mb-2">
                          <small className="text-muted">Tag:</small>
                          <Badge bg="primary" className="ms-2">
                            {current.tagger1.tag}
                          </Badge>
                        </div>
                        <div>
                          <small className="text-muted">Keyword:</small>
                          <Badge bg="secondary" className="ms-2">
                            {current.tagger1.keyword}
                          </Badge>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6}>
                    <Card className="border-info mb-3">
                      <Card.Header className="bg-info bg-opacity-10">
                        <strong>{current.tagger2.name}</strong>
                      </Card.Header>
                      <Card.Body>
                        <div className="mb-2">
                          <small className="text-muted">Tag:</small>
                          <Badge bg="primary" className="ms-2">
                            {current.tagger2.tag}
                          </Badge>
                        </div>
                        <div>
                          <small className="text-muted">Keyword:</small>
                          <Badge bg="secondary" className="ms-2">
                            {current.tagger2.keyword}
                          </Badge>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="shadow-sm sticky-top" style={{ top: '20px' }}>
              <Card.Body>
                <h6 className="mb-3">Your Decision</h6>
                <div className="mb-4">
                  <label className="form-label small fw-bold">Correct tag:</label>
                  <div className="d-grid gap-2">
                    <Button variant={currentTag === 'POSITIVE' ? 'success' : 'outline-success'} size="sm" onClick={() => setCurrentTag('POSITIVE')}>
                      ✓ POSITIVE
                    </Button>
                    <Button variant={currentTag === 'NEGATIVE' ? 'danger' : 'outline-danger'} size="sm" onClick={() => setCurrentTag('NEGATIVE')}>
                      ✗ NEGATIVE
                    </Button>
                    <Button variant={currentTag === 'NOT RELEVANT' ? 'secondary' : 'outline-secondary'} size="sm" onClick={() => setCurrentTag('NOT RELEVANT')}>
                      ○ NOT RELEVANT
                    </Button>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold">
                    Correct keyword(s): {currentTag === 'POSITIVE' ? <span className="text-danger">*</span> : <span className="text-muted">(optional)</span>}
                  </label>
                  <div className="d-flex flex-wrap">
                    {loadingKeywords ? (
                      <small className="text-muted">Loading keywords...</small>
                    ) : keywords.length === 0 ? (
                      <small className="text-muted">No keywords available</small>
                    ) : (
                      keywords.map((kw) => (
                        <Form.Check
                          key={kw.word_id}
                          type="checkbox"
                          id={`admin-kw-${current.tweetId}-${kw.word_id}`}
                          label={kw.word_text}
                          className="me-3 mb-2"
                          checked={currentKeywords.includes(kw.word_id)}
                          onChange={() => toggleKeyword(kw.word_id)}
                        />
                      ))
                    )}
                  </div>
                </div>
                {message && <Alert className="mt-2 mb-0 py-1" variant="warning">{message}</Alert>}
                <div className="d-grid gap-2 mt-3">
                  <Button variant="primary" size="sm" className="w-100" onClick={saveDecision}>
                    Confirm Decision
                  </Button>
                  <div className="d-flex justify-content-between">
                    <Button variant="outline-secondary" size="sm" onClick={() => setCurrentIdx((i) => Math.max(0, i-1))}>Previous</Button>
                    <Button variant="outline-secondary" size="sm" onClick={() => setCurrentIdx((i) => Math.min(conflicts.length-1, i+1))}>Next</Button>
                  </div>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={submitAll}
                    disabled={
                      Object.values(decisions).filter((v) => v?.tag && v?.keywords && v.keywords.length > 0).length !==
                      conflicts.length
                    }
                  >
                    Submit All Decisions
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        <Card className="shadow-sm">
          <Card.Body className="text-center py-5">
            <h4>All conflicts resolved!</h4>
            <p className="text-muted">You have reviewed all {conflicts.length} tweets.</p>
            <Button
              variant="primary"
              size="lg"
              onClick={submitAll}
              disabled={
                Object.values(decisions).filter((v) => v?.tag && v?.keywords && v.keywords.length > 0).length !==
                conflicts.length
              }
            >
              Submit All Decisions
            </Button>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}