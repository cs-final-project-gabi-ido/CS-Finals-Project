import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Button, ButtonGroup, Alert } from 'react-bootstrap'
import AdminDesign1 from '../components/admin/AdminDesign1'
import AdminDesign2 from '../components/admin/AdminDesign2'
import './AdminPage.css'

export default function AdminPage({ user, onLogout }) {
  const navigate = useNavigate()
  const [design, setDesign] = useState(1)

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

  return (
    <div className="admin-page-bg">
      <Container fluid className="py-4">
        {/* Header with logout and design toggle */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="mb-0">Admin Oversight</h2>
            <p className="text-muted mb-0">Resolve tagging conflicts and make final decisions</p>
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
              </ButtonGroup>
            </div>
            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>

        {/* Design content */}
        {design === 1 && <AdminDesign1 />}
        {design === 2 && <AdminDesign2 />}
      </Container>
    </div>
  )
}
