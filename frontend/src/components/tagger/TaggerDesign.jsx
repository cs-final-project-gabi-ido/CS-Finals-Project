import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Card, Button, Form, Row, Col } from 'react-bootstrap'
import { createTagLog } from '../../services/taggerService.js'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export default function TaggerDesign({ tweets = [], taggerId }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [tagsByTweet, setTagsByTweet] = useState({})
  const [tagsLoaded, setTagsLoaded] = useState(false)
  const [currentTag, setCurrentTag] = useState(null)
  const [currentKeywords, setCurrentKeywords] = useState([])
  const [message, setMessage] = useState('')
  const [keywords, setKeywords] = useState([])
  const [loadingKeywords, setLoadingKeywords] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [initialPositioned, setInitialPositioned] = useState(false)

  const isTweetCompletedByTagger = (tweet) => {
    const tagData = tagsByTweet[tweet.tweet_id]
    if (!tagData) return false
    if (tagData.first_tagger_id === taggerId) return !!tagData.label_first_tagger
    if (tagData.second_tagger_id === taggerId) return !!tagData.label_second_tagger
    return false
  }

  const orderedTweets = useMemo(() => {
    const completed = []
    const pending = []

    for (const tweet of tweets) {
      if (isTweetCompletedByTagger(tweet)) {
        completed.push(tweet)
      } else {
        pending.push(tweet)
      }
    }

    return [...completed, ...pending]
  }, [tweets, tagsByTweet, taggerId])

  const refreshTags = async () => {
    try {
      const savedUser = localStorage.getItem('user')
      const localUser = savedUser ? JSON.parse(savedUser) : null
      const effectiveTaggerId = taggerId || localUser?.id
      if (!effectiveTaggerId) return

      const res = await fetch(
        `${API_BASE}/tags/?tagger_id=${encodeURIComponent(effectiveTaggerId)}&only_pending=true&limit=100000`
      )
      if (!res.ok) return
      const data = await res.json()
      const mapped = {}
      for (const tag of data || []) {
        mapped[tag.tweet_id] = tag
      }
      setTagsByTweet(mapped)
    } catch (err) {
      console.error('Error fetching tags:', err)
    } finally {
      setTagsLoaded(true)
    }
  }

  useEffect(() => {
    refreshTags()
  }, [taggerId])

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

  const current = orderedTweets[currentIndex]

  useEffect(() => {
    if (!tagsLoaded) return;

    if (!orderedTweets.length) {
      setCurrentIndex(0)
      setInitialPositioned(false)
      return
    }

    if (!initialPositioned) {
      const firstPendingIndex = orderedTweets.findIndex((tweet) => !isTweetCompletedByTagger(tweet))
      setCurrentIndex(firstPendingIndex >= 0 ? firstPendingIndex : 0)
      setInitialPositioned(true)
    }
  }, [orderedTweets, tagsLoaded, initialPositioned])

  useEffect(() => {
    if (!current) {
      setCurrentTag(null)
      setCurrentKeywords([])
      return
    }

    const tagData = tagsByTweet[current.tweet_id]
    const isFirst = tagData?.first_tagger_id === taggerId
    const isSecond = tagData?.second_tagger_id === taggerId

    if (isFirst) {
      setCurrentTag(tagData?.label_first_tagger || null)
      const selectedIds = (tagData?.keywords_tagger_1 || [])
        .map((text) => keywords.find((kw) => kw.word_text === text)?.word_id)
        .filter(Boolean)
      setCurrentKeywords(selectedIds)
    } else if (isSecond) {
      setCurrentTag(tagData?.label_second_tagger || null)
      const selectedIds = (tagData?.keywords_tagger_2 || [])
        .map((text) => keywords.find((kw) => kw.word_text === text)?.word_id)
        .filter(Boolean)
      setCurrentKeywords(selectedIds)
    } else {
      setCurrentTag(null)
      setCurrentKeywords([])
    }

    setMessage('')
  }, [currentIndex, current, tagsByTweet, keywords, taggerId])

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

      const tagData = tagsByTweet[tweetId] || null

      // Determine if this is first or second tagger
      // If current tagger already tagged this tweet, update their existing slot
      const currentTaggerIsFirst = tagData?.first_tagger_id === taggerId
      const currentTaggerIsSecond = tagData?.second_tagger_id === taggerId
      const isFirstTagger = currentTaggerIsFirst || (!tagData || (!tagData.first_tagger_id && !currentTaggerIsSecond))
      const isUpdate =
        (isFirstTagger && !!tagData?.label_first_tagger) ||
        (!isFirstTagger && !!tagData?.label_second_tagger)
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
        [isFirstTagger ? 'keywords_tagger_1' : 'keywords_tagger_2']:
          currentTag === 'POSITIVE' ? keywordTextsToSave : [],
        expert_tag: expertTag || null,
      }
      const tagLogData = {
        tagger_id: taggerId,
        tweet_id: tweetId,
        label: currentTag,
        keywords: keywordTextsToSave,
      }
      createTagLog(tagLogData).catch((error) => {
        console.error('Tag log write failed:', error)
      })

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

      await refreshTags()

      setMessage(isUpdate ? 'Tag updated successfully!' : 'Tag submitted successfully!')

      // Auto-advance to next tweet if not at the end
      setTimeout(() => {
        if (currentIndex < orderedTweets.length - 1) {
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
    if (currentIndex < orderedTweets.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const prevTweet = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const completedCount = orderedTweets.filter((tweet) => isTweetCompletedByTagger(tweet)).length

  const progress = orderedTweets.length ? Math.round((completedCount / orderedTweets.length) * 100) : 0

  if (!orderedTweets.length) {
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
          <span>{completedCount} / {tweets.length}</span>
        </div>
        <div className="progress">
          <div className="progress-bar bg-success" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {progress === 100 ? (
        <Card className="shadow-sm">
          <Card.Body className="text-center py-5">
            <h4>✓ Batch Complete!</h4>
            <p className="text-muted mb-3">You have successfully tagged all {orderedTweets.length} tweets in your batch.</p>
          </Card.Body>
        </Card>
      ) : currentIndex < orderedTweets.length ? (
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
                    variant={
                      (tagsByTweet[current?.tweet_id]?.first_tagger_id === taggerId && tagsByTweet[current?.tweet_id]?.label_first_tagger) ||
                      (tagsByTweet[current?.tweet_id]?.second_tagger_id === taggerId && tagsByTweet[current?.tweet_id]?.label_second_tagger)
                        ? 'info'
                        : 'primary'
                    }
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? 'Submitting...'
                      : (
                        (tagsByTweet[current?.tweet_id]?.first_tagger_id === taggerId && tagsByTweet[current?.tweet_id]?.label_first_tagger) ||
                        (tagsByTweet[current?.tweet_id]?.second_tagger_id === taggerId && tagsByTweet[current?.tweet_id]?.label_second_tagger)
                      )
                        ? 'Update'
                        : 'Submit'}
                  </Button>
                  <div className="d-flex justify-content-between">
                    <Button variant="outline-secondary" onClick={prevTweet} disabled={currentIndex === 0}>Previous</Button>
                    <Button variant="outline-secondary" onClick={nextTweet} disabled={currentIndex === orderedTweets.length - 1}>Next</Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        <Card className="shadow-sm">
          <Card.Body className="text-center py-5">
            <h4>✓ Batch Complete!</h4>
            <p className="text-muted">You have finished your batch of {orderedTweets.length} tweets.</p>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}