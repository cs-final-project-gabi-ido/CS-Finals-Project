import React, { useEffect, useState } from 'react'
import { Card, Button, Badge, Row, Col, Form, Alert } from 'react-bootstrap'

// MOCK DATA: Replace with API call to /tags endpoint with conflicting tags
const MOCK_CONFLICTS = [
  {
    tweetId: 101,
    content: 'This product is absolutely amazing! Best purchase ever!',
    author: 'User A',
    tagger1: { name: 'Tagger 1', tag: 'POSITIVE', keyword: 'amazing' },
    tagger2: { name: 'Tagger 2', tag: 'POSITIVE', keyword: 'Best' },
  },
  {
    tweetId: 102,
    content: 'Terrible service, never coming back',
    author: 'User B',
    tagger1: { name: 'Tagger 1', tag: 'NEGATIVE', keyword: 'Terrible' },
    tagger2: { name: 'Tagger 2', tag: 'NOT RELEVANT', keyword: 'service' },
  },
  {
    tweetId: 103,
    content: 'The weather is sunny today',
    author: 'User C',
    tagger1: { name: 'Tagger 1', tag: 'NOT RELEVANT', keyword: 'weather' },
    tagger2: { name: 'Tagger 2', tag: 'POSITIVE', keyword: 'sunny' },
  },
  {
    tweetId: 104,
    content: 'Just opened a new store in downtown',
    author: 'User D',
    tagger1: { name: 'Tagger 1', tag: 'NOT RELEVANT', keyword: 'store' },
    tagger2: { name: 'Tagger 2', tag: 'NOT RELEVANT', keyword: 'opened' },
  },
]

export default function AdminDesign1() {
  // MOCK STATE: Replace with actual state management/API later
  const [decisions, setDecisions] = useState({})
  const [currentIdx, setCurrentIdx] = useState(0)
  const [currentTag, setCurrentTag] = useState(null)
  const [currentKeyword, setCurrentKeyword] = useState('')
  const [message, setMessage] = useState('')

  const current = MOCK_CONFLICTS[currentIdx]

  useEffect(() => {
    const saved = decisions[current?.tweetId]
    setCurrentTag(saved?.tag || null)
    setCurrentKeyword(saved?.keyword || '')
    setMessage('')
  }, [currentIdx])

  const saveDecision = () => {
    setMessage('')
    if (!currentTag || !currentKeyword) {
      setMessage('Please choose both a tag and a keyword, then confirm.')
      return
    }
    setDecisions({
      ...decisions,
      [current.tweetId]: { tag: currentTag, keyword: currentKeyword },
    })
    setMessage('Decision saved.')
  }

  const submitAll = () => {
    if (Object.keys(decisions).length !== MOCK_CONFLICTS.length || Object.values(decisions).some(v => !v?.tag || !v?.keyword)) {
      alert('Please complete decisions (tag + keyword) for all tweets before submitting.')
      return
    }
    console.log('Admin decisions:', decisions)
    alert('Admin decisions submitted! (Mock data logged to console)')
  }

  const progress = Math.round(((Object.values(decisions).filter(v => v?.tag && v?.keyword).length) / MOCK_CONFLICTS.length) * 100)

  return (
    <div>
      {/* Progress */}
      <div className="mb-4">
        <div className="d-flex justify-content-between mb-2">
          <span className="fw-bold">Resolved</span>
          <span>{Object.keys(decisions).length} / {MOCK_CONFLICTS.length}</span>
        </div>
        <div className="progress">
          <div className="progress-bar bg-primary" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {currentIdx < MOCK_CONFLICTS.length ? (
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
                  <label className="form-label small fw-bold">Correct keyword:</label>
                  <Form.Select size="sm" value={currentKeyword} onChange={(e) => setCurrentKeyword(e.target.value)}>
                    <option value="">Select keyword</option>
                    <option value={current.tagger1.keyword}>{current.tagger1.keyword}</option>
                    <option value={current.tagger2.keyword}>{current.tagger2.keyword}</option>
                  </Form.Select>
                </div>
                {message && <Alert className="mt-2 mb-0 py-1" variant="warning">{message}</Alert>}
                <div className="d-grid gap-2 mt-3">
                  <Button variant="primary" size="sm" className="w-100" onClick={saveDecision}>
                    Confirm Decision
                  </Button>
                  <div className="d-flex justify-content-between">
                    <Button variant="outline-secondary" size="sm" onClick={() => setCurrentIdx((i) => Math.max(0, i-1))}>Previous</Button>
                    <Button variant="outline-secondary" size="sm" onClick={() => setCurrentIdx((i) => Math.min(MOCK_CONFLICTS.length-1, i+1))}>Next</Button>
                  </div>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={submitAll}
                    disabled={Object.values(decisions).filter(v => v?.tag && v?.keyword).length !== MOCK_CONFLICTS.length}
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
            <p className="text-muted">You have reviewed all {MOCK_CONFLICTS.length} tweets.</p>
            <Button
              variant="primary"
              size="lg"
              onClick={submitAll}
              disabled={Object.values(decisions).filter(v => v?.tag && v?.keyword).length !== MOCK_CONFLICTS.length}
            >
              Submit All Decisions
            </Button>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}
