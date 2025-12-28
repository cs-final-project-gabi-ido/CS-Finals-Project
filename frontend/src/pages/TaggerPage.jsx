import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Button, ButtonGroup, Alert } from 'react-bootstrap'
import TaggerDesign1 from '../components/tagger/TaggerDesign1'
import TaggerDesign2 from '../components/tagger/TaggerDesign2'
import TaggerDesign3 from '../components/tagger/TaggerDesign3'
import './TaggerPage.css'

export default function TaggerPage({ user, onLogout }) {
  const navigate = useNavigate()
  const [design, setDesign] = useState(1)

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

  return (
    <div className="tagger-page-bg">
      <Container fluid className="py-4">
        {/* Header with logout and design toggle */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="mb-0">Tagger Dashboard</h2>
            <p className="text-muted mb-0">Hello, {user?.username}</p>
          </div>
          <div className="d-flex gap-3 align-items-center">
            <div>
              <label className="form-label small mb-1">Design</label>
              <ButtonGroup size="sm">
                <Button
                  variant={design === 1 ? 'dark' : 'light'}
                  onClick={() => setDesign(1)}
                  className="border"
                >
                  Design 1
                </Button>
                <Button
                  variant={design === 2 ? 'dark' : 'light'}
                  onClick={() => setDesign(2)}
                  className="border"
                >
                  Design 2
                </Button>
                <Button
                  variant={design === 3 ? 'dark' : 'light'}
                  onClick={() => setDesign(3)}
                  className="border"
                >
                  Design 3
                </Button>
              </ButtonGroup>
            </div>
            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>

        {/* Design content */}
        {design === 1 && <TaggerDesign1 />}
        {design === 2 && <TaggerDesign2 />}
        {design === 3 && <TaggerDesign3 />}
      </Container>
    </div>
  )
}
