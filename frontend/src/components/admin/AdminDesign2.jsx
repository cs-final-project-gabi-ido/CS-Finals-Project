import React, { useState } from 'react'
import { Card, Button, Badge, Row, Col, Form, Alert, Spinner } from 'react-bootstrap'

export default function AdminDesign2({ conflicts = [], loading = false }) {
  const [decisions, setDecisions] = useState({})
  const [warnings, setWarnings] = useState({})

  const setKeyword = (tweetId, keyword) => {
    setWarnings((w) => ({ ...w, [tweetId]: '' }))
    setDecisions((prev) => ({
      ...prev,
      [tweetId]: { tag: prev[tweetId]?.tag || null, keyword },
    }))
  }

  const setTag = (tweetId, tag) => {
    const hasKeyword = decisions[tweetId]?.keyword
    if (!hasKeyword) {
      setWarnings((w) => ({ ...w, [tweetId]: 'Select a keyword before choosing a tag.' }))
      return
    }
    setWarnings((w) => ({ ...w, [tweetId]: '' }))
    setDecisions((prev) => ({
      ...prev,
      [tweetId]: { tag, keyword: prev[tweetId].keyword },
    }))
  }

  const handleSubmit = () => {
    if (Object.values(decisions).filter(v => v?.tag && v?.keyword).length !== conflicts.length) {
      alert('Please complete decisions (tag + keyword) for all tweets before submitting.')
      return
    }
    console.log('Admin decisions (Design 2):', decisions)
    alert('Admin decisions submitted!')
  }

  const progress = conflicts.length
    ? Math.round(((Object.keys(decisions).length) / conflicts.length) * 100)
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
          <div className="progress-bar bg-info" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Card grid: 2 per row */}
      <Row className="g-4 mb-4">
        {conflicts.map((conflict) => {
          const decision = decisions[conflict.tweetId]
          return (
            <Col lg={6} key={conflict.tweetId}>
              <Card className={`shadow-sm h-100 ${decision ? 'border-success border-2' : ''}`}>
                <Card.Header className="bg-light">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold">Tweet #{conflict.tweetId}</span>
                    {decision && <Badge bg="success">✓</Badge>}
                  </div>
                </Card.Header>
                <Card.Body>
                  <p className="lead small">{conflict.content}</p>
                  <p className="text-muted small">by @{conflict.author}</p>

                  <hr />

                  {/* Taggers' choices side by side */}
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <div className="p-2 border rounded">
                        <small className="fw-bold text-muted">{conflict.tagger1.name}</small>
                        <div className="mt-1">
                          <Badge bg="primary" className="me-1">
                            {conflict.tagger1.tag}
                          </Badge>
                          <br />
                          <small className="text-muted">{conflict.tagger1.keyword}</small>
                        </div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="p-2 border rounded">
                        <small className="fw-bold text-muted">{conflict.tagger2.name}</small>
                        <div className="mt-1">
                          <Badge bg="info" className="me-1">
                            {conflict.tagger2.tag}
                          </Badge>
                          <br />
                          <small className="text-muted">{conflict.tagger2.keyword}</small>
                        </div>
                      </div>
                    </div>
                  </div>

                  <hr />

                  {/* Decision controls */}
                  <label className="form-label small fw-bold">Choose correct tag:</label>
                  <div className="btn-group w-100 mb-3" role="group">
                    {['POSITIVE', 'NEGATIVE', 'NOT RELEVANT'].map((tag) => (
                      <input
                        key={tag}
                        type="radio"
                        className="btn-check"
                        name={`tag-${conflict.tweetId}`}
                        id={`tag-${conflict.tweetId}-${tag}`}
                        value={tag}
                        checked={decision?.tag === tag}
                        onChange={() => setTag(conflict.tweetId, tag)}
                      />
                    ))}
                    <label className="btn btn-outline-success" htmlFor={`tag-${conflict.tweetId}-POSITIVE`}>
                      ✓ POS
                    </label>
                    <label className="btn btn-outline-danger" htmlFor={`tag-${conflict.tweetId}-NEGATIVE`}>
                      ✗ NEG
                    </label>
                    <label className="btn btn-outline-secondary" htmlFor={`tag-${conflict.tweetId}-NOT RELEVANT`}>
                      ○ NR
                    </label>
                  </div>

                  <label className="form-label small fw-bold">Choose correct keyword:</label>
                  <Form.Select
                    size="sm"
                    value={decision?.keyword || ''}
                    onChange={(e) => setKeyword(conflict.tweetId, e.target.value)}
                  >
                    <option value="">Select keyword</option>
                    <option value={conflict.tagger1.keyword}>{conflict.tagger1.keyword}</option>
                    <option value={conflict.tagger2.keyword}>{conflict.tagger2.keyword}</option>
                  </Form.Select>
                  {warnings[conflict.tweetId] && (
                    <Alert className="mt-2 mb-0 py-1" variant="warning">{warnings[conflict.tweetId]}</Alert>
                  )}
                </Card.Body>
              </Card>
            </Col>
          )
        })}
      </Row>

      <div className="text-center mb-4">
        <Button
          variant="primary"
          size="lg"
          onClick={handleSubmit}
          disabled={Object.values(decisions).filter(v => v?.tag && v?.keyword).length !== conflicts.length}
        >
          Submit All Decisions
        </Button>
      </div>
    </div>
  )
}
