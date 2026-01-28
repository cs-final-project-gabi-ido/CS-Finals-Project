import React, { useEffect, useState } from 'react'
import { Card, Button, Form, Row, Col } from 'react-bootstrap'
import { createTagLog } from '../../services/taggerService.js'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export default function TaggerDesign({ tweets = [], taggerId }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selections, setSelections] = useState({})
  const [submittedTweets, setSubmittedTweets] = useState({})
  const [currentTag, setCurrentTag] = useState(null)
  const [currentKeywords, setCurrentKeywords] = useState([])
  const [message, setMessage] = useState('')
  const [keywords, setKeywords] = useState([])
  const [loadingKeywords, setLoadingKeywords] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const storedIndex = localStorage.getItem(`tagger_${taggerId}_index`)
    const storedSelections = localStorage.getItem(`tagger_${taggerId}_selections`)
    const storedSubmitted = localStorage.getItem(`tagger_${taggerId}_submitted`)

    if (storedIndex !== null) {
      const idx = parseInt(storedIndex)
      if (idx >= 0 && idx < tweets.length) {
        setCurrentIndex(idx)
      }
    }

    if (storedSelections) {
      try {
        setSelections(JSON.parse(storedSelections))
      } catch (err) {
        console.error('Error parsing selections from localStorage:', err)
      }
    }

    if (storedSubmitted) {
      try {
        setSubmittedTweets(JSON.parse(storedSubmitted))
      } catch (err) {
        console.error('Error parsing submitted tweets from localStorage:', err)
      }
    }
  }, [taggerId, tweets.length])

  // Save to localStorage whenever index or selections change
  useEffect(() => {
    localStorage.setItem(`tagger_${taggerId}_index`, currentIndex.toString())
  }, [currentIndex, taggerId])

  useEffect(() => {
    localStorage.setItem(`tagger_${taggerId}_selections`, JSON.stringify(selections))
  }, [selections, taggerId])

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

  const current = tweets[currentIndex]

  // Load saved selection when navigating between tweets
  useEffect(() => {
    if (!current) {
      setCurrentTag(null)
      setCurrentKeywords([])
      return
    }
    const saved = selections[current.tweet_id]
    setCurrentTag(saved?.tag || null)
    setCurrentKeywords(saved?.keywords || [])
    setMessage('')
  }, [currentIndex, current, selections])

  const toggleKeyword = (wordId) => {
    setCurrentKeywords((prev) =>
      prev.includes(wordId) ? prev.filter((id) => id !== wordId) : [...prev, wordId]
    )
  }

  const copyToClipboard = async () => {
    if (!current?.tweet_content) {
      setMessage('No text to copy')
      return
    }
    try {
      await navigator.clipboard.writeText(current.tweet_content)
      setMessage('Text copied to clipboard!')
      // Clear message after 2 seconds
      setTimeout(() => setMessage(''), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
      setMessage('Failed to copy to clipboard')
    }
  }

  const handleSubmit = async () => {
    setMessage('')
    if (!currentTag) {
      setMessage('Please select a tag before submitting.')
      return
    }
    // Features are required only for POSITIVE tags
    if (currentTag === 'POSITIVE' && currentKeywords.length === 0) {
      setMessage('Please select at least one feature for POSITIVE tags.')
      return
    }

    try {
      setIsSubmitting(true)
      const tweetId = current.tweet_id
      
      // Convert keyword IDs to keyword text for logging
      const keywordIdsToSave = currentTag === 'POSITIVE' ? currentKeywords : []
      const keywordTextsToSave = keywordIdsToSave.map(id => {
        const keyword = keywords.find(kw => kw.word_id === id)
        return keyword?.word_text || ''
      }).filter(text => text)

      // Fetch current tag state to determine which tagger slot to fill
      const tagRes = await fetch(`${API_BASE}/tags/${tweetId}`)
      let tagData = null
      if (tagRes.ok) {
        tagData = await tagRes.json()
      }

      // Determine if this is first or second tagger
      // If current tagger already tagged this tweet, update their existing slot
      const currentTaggerIsFirst = tagData?.first_tagger_id === taggerId
      const currentTaggerIsSecond = tagData?.second_tagger_id === taggerId
      const isFirstTagger = currentTaggerIsFirst || (!tagData || (!tagData.first_tagger_id && !currentTaggerIsSecond))
      const isUpdate = submittedTweets[tweetId]
      const otherTaggerId = isFirstTagger ? tagData?.second_tagger_id : tagData?.first_tagger_id
      const otherTaggerLabel = isFirstTagger ? tagData?.label_second_tagger : tagData?.label_first_tagger
      const expertTag = tagData?.expert_tag


      // POST/PUT tag entry ONCE for this tweet
      const tagPayload = {
        tweet_id: tweetId,
        [isFirstTagger ? 'first_tagger_id' : 'second_tagger_id']: taggerId,
        [isFirstTagger ? 'label_first_tagger' : 'label_second_tagger']: currentTag,
        [isFirstTagger ? 'second_tagger_id' : 'first_tagger_id']: otherTaggerId || null,
        [isFirstTagger ? 'label_second_tagger' : 'label_first_tagger']: otherTaggerLabel || null,
        expert_tag: expertTag || null,
      }
      const tagLogData = {
        tagger_id: taggerId,
        tweet_id: tweetId,
        label: currentTag,
        keywords: keywordTextsToSave,
      }
      await createTagLog(tagLogData)

      const method = tagData ? 'PUT' : 'POST'
      const tagUrl = tagData ? `${API_BASE}/tags/${tweetId}` : `${API_BASE}/tags/`

      const tagResult = await fetch(tagUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tagPayload),
      })

      if (!tagResult.ok) {
        throw new Error(`Failed to submit tag for tweet ${tweetId}`)
      }

      // Delete old keywords if updating
      if (isUpdate) {
        await fetch(`${API_BASE}/words_in_tweets/${tweetId}`, {
          method: 'DELETE',
        })
      }

      // POST each keyword (word_id) to words_in_tweets
      for (const wordId of keywordIdsToSave) {
        const wordPayload = {
          tweet_id: tweetId,
          word_id: wordId,
        }

        const wordRes = await fetch(`${API_BASE}/words_in_tweets/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(wordPayload),
        })

        if (!wordRes.ok) {
          console.warn(`Warning: Failed to link word ${wordId} to tweet ${tweetId}`)
        }
      }

      // Mark as submitted and save to selections
      const newSelections = {
        ...selections,
        [tweetId]: { tag: currentTag, keywords: keywordIdsToSave },
      }
      const newSubmitted = {
        ...submittedTweets,
        [tweetId]: true,
      }

      setSelections(newSelections)
      setSubmittedTweets(newSubmitted)
      localStorage.setItem(`tagger_${taggerId}_submitted`, JSON.stringify(newSubmitted))

      setMessage(isUpdate ? 'Tag updated successfully!' : 'Tag submitted successfully!')

      // Auto-advance to next tweet if not at the end
      setTimeout(() => {
        if (currentIndex < tweets.length - 1) {
          setCurrentIndex((prev) => prev + 1)
        }
      }, 500)
    } catch (err) {
      console.error('Submission error:', err)
      setMessage(`Error: ${err.message}`)
    } finally {
      setIsSubmitting(false)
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
    // Check all tweets have selections with tags
    if (Object.keys(selections).length !== tweets.length) {
      setMessage('Please tag all tweets before submitting.')
      return
    }
    // Check POSITIVE tags have keywords
    const invalidPositive = Object.values(selections).some(
      (v) => !v?.tag || (v.tag === 'POSITIVE' && (!v.keywords || v.keywords.length === 0))
    )
    if (invalidPositive) {
      setMessage('Please select at least one feature for all POSITIVE tags.')
      return
    }

    try {
      setMessage('Submitting...')

      // For each tweet, POST tag entry once, then POST keywords to words_in_tweets
      for (const [tweetId, decision] of Object.entries(selections)) {
        const { tag, keywords } = decision

        // Fetch current tag state to determine which tagger slot to fill
        const tagRes = await fetch(`${API_BASE}/tags/${tweetId}`)
        let tagData = null
        if (tagRes.ok) {
          tagData = await tagRes.json()
        }

        // Determine if this is first or second tagger
        const isFirstTagger = !tagData || !tagData.first_tagger_id

        // POST/PUT tag entry ONCE for this tweet
        const tagPayload = {
          tweet_id: tweetId,
          [isFirstTagger ? 'first_tagger_id' : 'second_tagger_id']: taggerId,
          [isFirstTagger ? 'label_first_tagger' : 'label_second_tagger']: tag,
        }

        const method = tagData ? 'PUT' : 'POST'
        const tagUrl = tagData ? `${API_BASE}/tags/${tweetId}` : `${API_BASE}/tags/`

        const tagResult = await fetch(tagUrl, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tagPayload),
        })

        if (!tagResult.ok) {
          throw new Error(`Failed to submit tag for tweet ${tweetId}`)
        }

        // Now POST each keyword (word_id) to words_in_tweets
        for (const wordId of keywords) {
          const wordPayload = {
            tweet_id: tweetId,
            word_id: wordId,
          }

          const wordRes = await fetch(`${API_BASE}/words_in_tweets/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(wordPayload),
          })

          if (!wordRes.ok) {
            console.warn(`Warning: Failed to link word ${wordId} to tweet ${tweetId}, continuing...`)
            // Don't throw, allow other keywords to be submitted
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
      (Object.values(selections).filter((v) => v?.tag).length / tweets.length) *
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
                <div className="d-flex justify-content-between align-items-start">
                  <p className="lead mb-0">{current.tweet_content}</p>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    className="ms-3"
                    onClick={copyToClipboard}
                    title="Copy tweet text to clipboard"
                  >
                    📋
                  </Button>
                </div>
                <div className="mt-3" >
                  <label className="form-label fw-bold small">
                    Select features (multiple allowed):
                    {currentTag === 'POSITIVE' ? <span className="text-danger"> *</span> : null}
                  </label>
                  <div className="d-flex flex-column align-items-end" dir="rtl">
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
                          id={`kw-${currentIndex}-${kw.word_id}`}
                          label={kw.word_text}
                          className="me-2"
                          checked={currentKeywords.includes(kw.word_id)}
                          onChange={() => toggleKeyword(kw.word_id)}
                        />

                      ))
                    )}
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
                    variant={currentTag === 'UNSURE' ? 'warning' : 'outline-warning'}
                    size="lg"
                    onClick={() => setCurrentTag('UNSURE')}
                  >
                    ? UNSURE
                  </Button>
                </div>
                {message && <div className="mt-3 text-success small">{message}</div>}
                <div className="d-grid gap-2 mt-3">
                  <Button
                    variant={submittedTweets[current?.tweet_id] ? 'info' : 'primary'}
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Submitting...' : submittedTweets[current?.tweet_id] ? 'Update' : 'Submit'}
                  </Button>
                  <div className="d-flex justify-content-between">
                    <Button variant="outline-secondary" onClick={prevTweet} disabled={currentIndex === 0}>Previous</Button>
                    <Button variant="outline-secondary" onClick={nextTweet} disabled={currentIndex === tweets.length - 1}>Next</Button>
                  </div>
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