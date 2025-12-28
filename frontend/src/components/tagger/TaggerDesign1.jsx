import React, { useEffect, useState } from 'react'
import { Card, Button, ButtonGroup, Form, Row, Col } from 'react-bootstrap'

export default function TaggerDesign1({ tweets = [], taggerId }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selections, setSelections] = useState({})
  const [currentTag, setCurrentTag] = useState(null)
  const [currentWord, setCurrentWord] = useState(null)
  const [message, setMessage] = useState('')

  const current = tweets[currentIndex]

  // Load saved selection when navigating between tweets
  useEffect(() => {
    if (!current) {
      setCurrentTag(null)
      setCurrentWord(null)
      return
    }
    const saved = selections[current.id]
    setCurrentTag(saved?.tag || null)
    setCurrentWord(saved?.word || null)
    setMessage('')
  }, [currentIndex, current, selections])

  const saveDecision = () => {
    setMessage('')
    if (!currentTag || !currentWord) {
      setMessage('Please select both a tag and a keyword before saving.')
      return
    }
    setSelections({
      ...selections,
      [current.id]: { tag: currentTag, word: currentWord },
    })
    setMessage('Decision saved for this tweet.')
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

  const handleSubmitAll = () => {
    if (Object.keys(selections).length !== tweets.length) {
      setMessage('Please complete decisions for all tweets before submitting.')
      return
    }
    console.log('Tagger submissions (Design 1):', { taggerId, selections })
    alert('Taggings submitted!')
  }

  const progress = Math.round(((Object.keys(selections).length) / tweets.length) * 100)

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
                <span className="ms-2 text-muted small">by @{current.author}</span>
              </Card.Header>
              <Card.Body>
                <p className="lead">{current.content}</p>
                <div className="mt-3">
                  <label className="form-label fw-bold small">Select key word:</label>
                  <div>
                    {current.words.map((word) => (
                      <Button
                        key={word}
                        variant={currentWord === word ? 'primary' : 'outline-primary'}
                        size="sm"
                        className="me-2 mb-2"
                        onClick={() => setCurrentWord(word)}
                      >
                        {word}
                      </Button>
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
                    disabled={Object.keys(selections).length !== tweets.length}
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
              disabled={Object.keys(selections).length !== tweets.length}
            >
              Submit All Taggings
            </Button>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}
