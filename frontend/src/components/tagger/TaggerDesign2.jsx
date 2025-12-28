import React, { useState } from 'react'
import { Card, Button, Badge, Stack, Form, Alert } from 'react-bootstrap'

// MOCK DATA: Replace with API call to /tweets endpoint
const MOCK_TWEETS = [
  { id: 1, author: 'User A', content: 'This is amazing! #AI #MachineLearning', words: ['amazing', 'AI', 'MachineLearning'] },
  { id: 2, author: 'User B', content: 'Worst experience ever. Very disappointed.', words: ['Worst', 'disappointed'] },
  { id: 3, author: 'User C', content: 'Just a regular day at work', words: ['regular', 'work'] },
  { id: 4, author: 'User D', content: 'Love this new feature! Perfect!', words: ['Love', 'Perfect'] },
  { id: 5, author: 'User E', content: 'Need improvement in this area', words: ['improvement', 'improvement'] },
]

export default function TaggerDesign2() {
  // MOCK STATE: Replace with actual state management/API later
  const [selections, setSelections] = useState({})
  const [warnings, setWarnings] = useState({})

  const setWord = (tweetId, word) => {
    setWarnings((w) => ({ ...w, [tweetId]: '' }))
    setSelections((prev) => ({
      ...prev,
      [tweetId]: { tag: prev[tweetId]?.tag || null, word },
    }))
  }

  const setTag = (tweetId, tag) => {
    const hasWord = selections[tweetId]?.word
    if (!hasWord) {
      setWarnings((w) => ({ ...w, [tweetId]: 'Select a keyword before choosing a tag.' }))
      return
    }
    setWarnings((w) => ({ ...w, [tweetId]: '' }))
    setSelections((prev) => ({
      ...prev,
      [tweetId]: { tag, word: prev[tweetId].word },
    }))
  }

  const handleSubmit = () => {
    // require all tweets to be decided
    if (Object.keys(selections).length !== MOCK_TWEETS.length || Object.values(selections).some(v => !v?.tag || !v?.word)) {
      alert('Please complete decisions (tag + keyword) for all tweets before submitting.')
      return
    }
    console.log('Tagger submissions (Design 2):', selections)
    alert('Taggings submitted! (Mock data logged to console)')
  }

  const progress = Math.round(((Object.values(selections).filter(v => v?.tag && v?.word).length) / MOCK_TWEETS.length) * 100)

  return (
    <div>
      <div className="mb-4">
        <div className="d-flex justify-content-between mb-2">
          <span className="fw-bold">Progress</span>
          <span>{Object.keys(selections).length} / {MOCK_TWEETS.length}</span>
        </div>
        <div className="progress">
          <div className="progress-bar bg-info" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Grid layout: 2 tweets per row */}
      <div className="row g-4 mb-4">
        {MOCK_TWEETS.map((tweet) => {
          const sel = selections[tweet.id]
          return (
            <div key={tweet.id} className="col-md-6">
              <Card className={`shadow-sm h-100 ${sel ? 'border-success border-2' : ''}`}>
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h6 className="mb-1">@{tweet.author}</h6>
                      <small className="text-muted">Tweet ID: {tweet.id}</small>
                    </div>
                    {sel && <Badge bg="success">✓</Badge>}
                  </div>

                  <p className="mb-3">{tweet.content}</p>

                  {/* Word selection */}
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Key word:</label>
                    <Stack direction="horizontal" gap={1} className="flex-wrap">
                      {tweet.words.map((word) => (
                        <Form.Check
                          key={word}
                          type="radio"
                          name={`word-${tweet.id}`}
                          label={word}
                          value={word}
                          onChange={() => setWord(tweet.id, word)}
                          checked={sel?.word === word}
                          className="cursor-pointer"
                        />
                      ))}
                    </Stack>
                  </div>

                  {/* Tag selection */}
                  <div>
                    <label className="form-label small fw-bold">Label:</label>
                    <div className="btn-group w-100" role="group">
                      {['POSITIVE', 'NEGATIVE', 'NOT RELEVANT'].map((tag) => (
                        <input
                          key={tag}
                          type="radio"
                          className="btn-check"
                          name={`tag-${tweet.id}`}
                          id={`tag-${tweet.id}-${tag}`}
                          value={tag}
                          checked={sel?.tag === tag}
                          onChange={() => setTag(tweet.id, tag)}
                        />
                      ))}
                      <label className="btn btn-outline-success" htmlFor={`tag-${tweet.id}-POSITIVE`}>
                        ✓ POSITIVE
                      </label>
                      <label className="btn btn-outline-danger" htmlFor={`tag-${tweet.id}-NEGATIVE`}>
                        ✗ NEGATIVE
                      </label>
                      <label className="btn btn-outline-secondary" htmlFor={`tag-${tweet.id}-NOT RELEVANT`}>
                        ○ NOT REL.
                      </label>
                    </div>
                  </div>
                  {warnings[tweet.id] && (
                    <Alert className="mt-2 mb-0 py-1" variant="warning">
                      {warnings[tweet.id]}
                    </Alert>
                  )}
                </Card.Body>
              </Card>
            </div>
          )
        })}
      </div>

      <div className="text-center mb-4">
        <Button
          variant="success"
          size="lg"
          onClick={handleSubmit}
          disabled={Object.values(selections).filter(v => v?.tag && v?.word).length !== MOCK_TWEETS.length}
        >
          Submit All Taggings
        </Button>
      </div>
    </div>
  )
}
