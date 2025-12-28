import React, { useState } from 'react'
import { ListGroup, Badge, Button, Form, Alert } from 'react-bootstrap'

export default function TaggerDesign3({ tweets = [], taggerId }) {
  const [selections, setSelections] = useState({}) // saved decisions
  const [drafts, setDrafts] = useState({}) // per-tweet temp selections
  const [expandedId, setExpandedId] = useState(null)
  const [warnings, setWarnings] = useState({})

  const setWord = (tweetId, word) => {
    setWarnings((w) => ({ ...w, [tweetId]: '' }))
    setDrafts((d) => ({ ...d, [tweetId]: { tag: d[tweetId]?.tag || null, word } }))
  }

  const setTag = (tweetId, tag) => {
    const hasWord = drafts[tweetId]?.word
    if (!hasWord) {
      setWarnings((w) => ({ ...w, [tweetId]: 'Select a keyword before choosing a tag.' }))
      return
    }
    setWarnings((w) => ({ ...w, [tweetId]: '' }))
    setDrafts((d) => ({ ...d, [tweetId]: { tag, word: d[tweetId].word } }))
  }

  const saveDecision = (tweetId) => {
    const draft = drafts[tweetId]
    if (!draft?.tag || !draft?.word) {
      setWarnings((w) => ({ ...w, [tweetId]: 'Please select both tag and keyword, then save.' }))
      return
    }
    setWarnings((w) => ({ ...w, [tweetId]: '' }))
    setSelections((prev) => ({ ...prev, [tweetId]: draft }))
  }

  const handleSubmit = () => {
    if (Object.values(selections).filter(v => v?.tag && v?.word).length !== tweets.length) {
      alert('Please complete decisions (tag + keyword) for all tweets before submitting.')
      return
    }
    console.log('Tagger submissions (Design 3):', { taggerId, selections })
    alert('Taggings submitted!')
  }

  const progress = tweets.length
    ? Math.round(((Object.values(selections).filter(v => v?.tag && v?.word).length) / tweets.length) * 100)
    : 0

  if (!tweets.length) {
    return (
      <ListGroup className="mb-4">
        <ListGroup.Item className="text-center py-5">
          <h6 className="mb-2">No tweets available</h6>
          <p className="text-muted mb-0">Tweets will appear here when available (limited to 50).</p>
        </ListGroup.Item>
      </ListGroup>
    )
  }

  return (
    <div>
      <div className="mb-4">
        <div className="d-flex justify-content-between mb-2">
          <span className="fw-bold">Progress</span>
          <span>{Object.keys(selections).length} / {tweets.length}</span>
        </div>
        <div className="progress">
          <div className="progress-bar bg-warning" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Accordion-style list */}
      <ListGroup className="mb-4">
        {tweets.map((tweet) => {
          const sel = selections[tweet.id]
          const isExpanded = expandedId === tweet.id
          return (
            <ListGroup.Item
              key={tweet.id}
              onClick={() => setExpandedId(isExpanded ? null : tweet.id)}
              className="cursor-pointer"
              style={{ cursor: 'pointer' }}
            >
              <div className="d-flex justify-content-between align-items-center">
                <div className="flex-grow-1">
                  <h6 className="mb-1">
                    Tweet #{tweet.id} by @{tweet.author}
                    {sel && <Badge bg="success" className="ms-2">✓ {sel.tag}</Badge>}
                  </h6>
                  <p className="mb-0 text-muted">{tweet.content}</p>
                </div>
                <Badge bg="secondary" className="ms-2">
                  {isExpanded ? '▼' : '▶'}
                </Badge>
              </div>

              {/* Expanded content */}
              {isExpanded && (
                <div className="mt-3 pt-3 border-top" onClick={(e) => e.stopPropagation()}>
                  <label className="form-label small fw-bold">Select key word:</label>
                  <div className="mb-3">
                    {tweet.words.map((word) => (
                      <Form.Check
                        key={word}
                        type="radio"
                        label={word}
                        name={`word-${tweet.id}`}
                        value={word}
                        checked={(drafts[tweet.id]?.word || selections[tweet.id]?.word) === word}
                        onChange={() => setWord(tweet.id, word)}
                        className="mb-1"
                      />
                    ))}
                  </div>

                  <label className="form-label small fw-bold">Choose label:</label>
                  <div className="d-grid gap-2">
                    {['POSITIVE', 'NEGATIVE', 'NOT RELEVANT'].map((tag) => (
                      <Button
                        key={tag}
                        variant={(drafts[tweet.id]?.tag || selections[tweet.id]?.tag) === tag ? (tag === 'POSITIVE' ? 'success' : tag === 'NEGATIVE' ? 'danger' : 'secondary') : 'outline-secondary'}
                        size="sm"
                        onClick={() => setTag(tweet.id, tag)}
                        className="text-start"
                      >
                        {tag === 'POSITIVE' && '✓'} {tag === 'NEGATIVE' && '✗'} {tag === 'NOT RELEVANT' && '○'} {tag}
                      </Button>
                    ))}
                  </div>

                  {warnings[tweet.id] && (
                    <Alert className="mt-2 mb-0 py-1" variant="warning">
                      {warnings[tweet.id]}
                    </Alert>
                  )}

                  <div className="d-grid gap-2 mt-3">
                    <Button size="sm" variant="primary" onClick={() => saveDecision(tweet.id)}>
                      Save Decision
                    </Button>
                  </div>
                </div>
              )}
            </ListGroup.Item>
          )
        })}
      </ListGroup>

      <div className="text-center mb-4">
        <Button
          variant="warning"
          size="lg"
          onClick={handleSubmit}
          disabled={Object.values(selections).filter(v => v?.tag && v?.word).length !== tweets.length}
        >
          Submit All Taggings
        </Button>
      </div>
    </div>
  )
}
