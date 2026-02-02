import React, { useEffect, useState } from 'react'
import { Card, Button, Badge, Row, Col, Form, Alert, Spinner } from 'react-bootstrap'
import { createExpertReviewLogs } from '../../services/taggerService.js'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export default function AdminDesign({ conflicts = [], loading = false, adminId }) {
  const [decisions, setDecisions] = useState({})
  const [submittedConflicts, setSubmittedConflicts] = useState({})
  const [currentIdx, setCurrentIdx] = useState(0)
  const [currentTag, setCurrentTag] = useState(null)
  const [currentKeywords, setCurrentKeywords] = useState([])
  const [message, setMessage] = useState('')
  const [keywords, setKeywords] = useState([])
  const [loadingKeywords, setLoadingKeywords] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const storedIndex = localStorage.getItem(`admin_${adminId}_index`)
    const storedDecisions = localStorage.getItem(`admin_${adminId}_decisions`)
    const storedSubmitted = localStorage.getItem(`admin_${adminId}_submitted`)
    
    if (storedIndex !== null) {
      const idx = parseInt(storedIndex)
      if (idx >= 0 && idx < conflicts.length) {
        setCurrentIdx(idx)
      }
    }
    
    if (storedDecisions) {
      try {
        setDecisions(JSON.parse(storedDecisions))
      } catch (err) {
        console.error('Error parsing decisions from localStorage:', err)
      }
    }

    if (storedSubmitted) {
      try {
        setSubmittedConflicts(JSON.parse(storedSubmitted))
      } catch (err) {
        console.error('Error parsing submitted conflicts from localStorage:', err)
      }
    }
  }, [adminId, conflicts.length])

  // Save to localStorage whenever index or decisions change
  useEffect(() => {
    localStorage.setItem(`admin_${adminId}_index`, currentIdx.toString())
  }, [currentIdx, adminId])

  useEffect(() => {
    localStorage.setItem(`admin_${adminId}_decisions`, JSON.stringify(decisions))
  }, [decisions, adminId])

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
    console.log(`[AdminDesign] Current conflict:`, current)
    if (current) {
      console.log(`  tagger1.keywords:`, current.tagger1?.keywords)
      console.log(`  tagger2.keywords:`, current.tagger2?.keywords)
    }
  }, [currentIdx, current, decisions])

  const toggleKeyword = (wordId) => {
    setCurrentKeywords((prev) => (prev.includes(wordId) ? prev.filter((id) => id !== wordId) : [...prev, wordId]))
  }

  const handleSubmit = async () => {
    setMessage('')
    if (!currentTag) {
      setMessage('Please choose a tag.')
      return
    }
    // Features are required only for POSITIVE tags
    if (currentTag === 'POSITIVE' && currentKeywords.length === 0) {
      setMessage('Please select at least one feature for POSITIVE tags.')
      return
    }
    
    try {
      setIsSubmitting(true)
      const tweetId = current.tweetId
      const keywordIdsToSave = currentTag === 'POSITIVE' ? currentKeywords : []
      const keywordTextsToSave = keywordIdsToSave.map((id) => {
        const keyword = keywords.find((kw) => kw.word_id === id)
        return keyword?.word_text || ''
      }).filter((text) => text)
      const isUpdate = submittedConflicts[tweetId]
      
      // PUT tag entry with admin_id (sets expert_tag)
      const tagPayload = {
        tweet_id: tweetId,
        expert_tag: currentTag,
        keywords_expert: currentTag === 'POSITIVE' ? keywordTextsToSave : [],
      }
      const reviewDate = {
        admin_id: adminId,
        tweet_id: tweetId,
        label: currentTag,
        action: 'ADMIN_REVIEW',
        keywords: keywordTextsToSave,
      }
      await createExpertReviewLogs(reviewDate);
      
      const tagRes = await fetch(`${API_BASE}/tags/${tweetId}?admin_id=${adminId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tagPayload),
      })
      
      if (!tagRes.ok) {
        throw new Error(`Failed to update tag for tweet ${tweetId}`)
      }
      
      // Mark as submitted and save to decisions
      const newDecisions = {
        ...decisions,
        [tweetId]: { tag: currentTag, keywords: keywordIdsToSave },
      }
      const newSubmitted = {
        ...submittedConflicts,
        [tweetId]: true,
      }
      
      setDecisions(newDecisions)
      setSubmittedConflicts(newSubmitted)
      localStorage.setItem(`admin_${adminId}_submitted`, JSON.stringify(newSubmitted))
      
      setMessage(isUpdate ? 'Decision updated successfully!' : 'Decision submitted successfully!')
      
      // Auto-advance to next conflict if not at the end
      setTimeout(() => {
        if (currentIdx < conflicts.length - 1) {
          setCurrentIdx((prev) => prev + 1)
        }
      }, 500)
    } catch (err) {
      console.error('Submission error:', err)
      setMessage(`Error: ${err.message}`)
    } finally {
      setIsSubmitting(false)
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
      
      // For each conflict, PUT tag entry with admin_id and expert keywords
      for (const [tweetId, decision] of Object.entries(decisions)) {
        const { tag, keywords: selectedKeywordIds } = decision
        const keywordIdsToSave = tag === 'POSITIVE' ? selectedKeywordIds : []
        const keywordTextsToSave = keywordIdsToSave.map((id) => {
          const keyword = keywords.find((kw) => kw.word_id === id)
          return keyword?.word_text || ''
        }).filter((text) => text)
        
        // PUT tag entry with admin_id (sets expert_tag)
        const tagPayload = {
          tweet_id: tweetId,
          expert_tag: tag,
          keywords_expert: tag === 'POSITIVE' ? keywordTextsToSave : [],
        }
        
        const tagRes = await fetch(`${API_BASE}/tags/${tweetId}?admin_id=${adminId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tagPayload),
        })
        
        if (!tagRes.ok) {
          console.warn(`Warning: Failed to update tag for tweet ${tweetId}, continuing...`)
        }
        
      }
      
      setMessage('')
      alert('Admin decisions submitted!')
      setDecisions({})
      setCurrentIdx(0)
      if (onRefresh) {
        await onRefresh()
      }
    } catch (err) {
      console.error('Submission error:', err)
      setMessage(`Error submitting: ${err.message}`)
    }
  }

  const progress = conflicts.length
    ? Math.round(
        (Object.values(decisions).filter((v) => v?.tag).length / conflicts.length) *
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
                          <small className="text-muted">Feature:</small>
                          {current.tagger1.tag === 'POSITIVE' ? (
                            <span className="ms-2 small">
                              {current.tagger1.keywords?.length ? current.tagger1.keywords.join(', ') : '(no features selected)'}
                            </span>
                          ) : (
                            <span className="ms-2 small text-muted">(no features)</span>
                          )}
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
                          <small className="text-muted">Feature:</small>
                          {current.tagger2.tag === 'POSITIVE' ? (
                            <span className="ms-2 small">
                              {current.tagger2.keywords?.length ? current.tagger2.keywords.join(', ') : '(no features selected)'}
                            </span>
                          ) : (
                            <span className="ms-2 small text-muted">(no features)</span>
                          )}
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
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold">
                    Correct feature(s):
                    {currentTag === 'POSITIVE' ? <span className="text-danger"> *</span> : null}
                  </label>
                  <div className="d-flex flex-wrap">
                    {loadingKeywords ? (
                      <small className="text-muted">Loading keywords...</small>
                    ) : currentTag !== 'POSITIVE' ? (
                      <small className="text-muted">Features only available for POSITIVE tags</small>
                    ) : keywords.length === 0 ? (
                      <small className="text-muted">No features available</small>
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
                {message && <Alert className="mt-2 mb-0 py-1" variant="success">{message}</Alert>}
                <div className="d-grid gap-2 mt-3">
                  <Button 
                    variant={submittedConflicts[current?.tweetId] ? 'info' : 'primary'} 
                    size="sm" 
                    className="w-100" 
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Submitting...' : submittedConflicts[current?.tweetId] ? 'Update Decision' : 'Submit Decision'}
                  </Button>
                  <div className="d-flex justify-content-between">
                    <Button variant="outline-secondary" size="sm" onClick={() => setCurrentIdx((i) => Math.max(0, i-1))}>Previous</Button>
                    <Button variant="outline-secondary" size="sm" onClick={() => setCurrentIdx((i) => Math.min(conflicts.length-1, i+1))}>Next</Button>
                  </div>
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
              disabled={Object.keys(decisions).length !== conflicts.length}
            >
              Submit All Decisions
            </Button>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}