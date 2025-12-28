import React, { useEffect, useState } from 'react'
import { Card, Button, ButtonGroup, Form, Row, Col } from 'react-bootstrap'

// MOCK DATA: Replace with API call to /tweets endpoint
const MOCK_TWEETS = [
  { id: 1, author: 'User A', content: 'This is amazing! #AI #MachineLearning', words: ['amazing', 'AI', 'MachineLearning'] },
  { id: 2, author: 'User B', content: 'Worst experience ever. Very disappointed.', words: ['Worst', 'disappointed'] },
  { id: 3, author: 'User C', content: 'Just a regular day at work', words: ['regular', 'work'] },
  { id: 4, author: 'User D', content: 'Love this new feature! Perfect!', words: ['Love', 'Perfect'] },
  { id: 5, author: 'User E', content: 'Need improvement in this area', words: ['improvement', 'improvement'] },
]

export default function TaggerDesign1() {
  // MOCK STATE: Replace with actual state management/API later
  const [tweets] = useState(MOCK_TWEETS)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selections, setSelections] = useState({})
  const [currentTag, setCurrentTag] = useState(null)
  const [currentWord, setCurrentWord] = useState(null)
  const [message, setMessage] = useState('')

  const current = tweets[currentIndex]

  // Load saved selection when navigating between tweets
  useEffect(() => {
    const saved = selections[current.id]
    setCurrentTag(saved?.tag || null)
    setCurrentWord(saved?.word || null)
    setMessage('')
  }, [currentIndex])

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
    // Require all tweets to be decided
    if (Object.keys(selections).length !== tweets.length) {
      setMessage('Please complete decisions for all tweets before submitting.')
      return
    }
    console.log('Tagger submissions (Design 1):', selections) // MOCK SUBMIT
    alert('Taggings submitted! (Mock data logged to console)')
  }

  const progress = Math.round(((Object.keys(selections).length) / tweets.length) * 100)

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
