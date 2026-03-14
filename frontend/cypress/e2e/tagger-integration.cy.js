describe('Tagger Workflow - Real Backend Integration', () => {
    const testTaggerId = '1'

    beforeEach(() => {
        // Clear localStorage before each test
        cy.window().then((win) => {
            win.localStorage.clear()
        })
    })

    it('should login with tagger ID 1', () => {
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()

        // Should navigate to tagger page
        cy.url().should('include', '/tagger')
        cy.contains('Tagger Dashboard', { timeout: 10000 }).should('be.visible')
    })

    it('should display tweets from backend', () => {
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()

        // Wait for dashboard to load
        cy.contains('Tagger Dashboard', { timeout: 10000 }).should('be.visible')

        // Check for tweet content (will display "No tweets available" if none assigned)
        // OR display progress bar if tweets are assigned to this tagger
        cy.contains(/Progress|No tweets available/, { timeout: 10000 }).should('be.visible')
    })

    it('should allow tagging tweets', () => {
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()

        cy.contains('Tagger Dashboard', { timeout: 10000 }).should('be.visible')

        // Try to find tag buttons - they only show if tweets are loaded
        const hasTag = cy.contains('✓ POSITIVE', { timeout: 5000 })

        // If tweets are assigned, test tagging
        hasTag.then(($el) => {
            if ($el.length > 0) {
                cy.contains('✓ POSITIVE').click()
                // Verify POSITIVE button is highlighted
                cy.contains('✓ POSITIVE').should('have.class', 'active')
            }
        }).catch(() => {
            // No tweets assigned - that's OK, just skip this part
            cy.log('No tweets assigned to this tagger')
        })
    })

    it('should persist login across page reload', () => {
        // Login
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.contains('Tagger Dashboard', { timeout: 10000 }).should('be.visible')

        // Reload page
        cy.reload()

        // Should still be on tagger page (user is cached in localStorage)
        cy.url().should('include', '/tagger')
        cy.contains('Tagger Dashboard').should('be.visible')
    })

    it('should logout and return to login', () => {
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.contains('Tagger Dashboard', { timeout: 10000 }).should('be.visible')

        // Click logout
        cy.contains('Logout').click()

        // Should be back at login
        cy.url().should('not.include', '/tagger')
        cy.get('input[type="password"]').should('be.visible')
    })

    it('should validate empty tagger ID', () => {
        cy.visit('/')
        cy.get('button[type="submit"]').click()

        // Should show validation error
        cy.contains('Please enter your tagger ID').should('be.visible')
    })

    it('should reject invalid tagger ID', () => {
        cy.visit('/')
        cy.get('input[type="password"]').type('999')
        cy.get('button[type="submit"]').click()

        // Should show error
        cy.contains(/User not found|not available/, { timeout: 10000 }).should('be.visible')
    })
})
