describe('Login Page Tests', () => {
    beforeEach(() => {
        // Clear localStorage before each test
        cy.window().then((win) => {
            win.localStorage.clear()
        })
    })

    it('should load the login page', () => {
        cy.visit('/')
        cy.get('input[type="password"]').should('be.visible')
        cy.get('button[type="submit"]').should('be.visible')
        cy.contains('Tagger ID').should('be.visible')
    })

    it('should login with tagger ID 1 successfully', () => {
        // Mock the API responses
        cy.intercept('GET', '**/taggers/1', {
            tagger_id: 1,
            tagger_name: 'Test Tagger',
            is_admin: false
        }).as('getTagger')

        cy.intercept('GET', '**/banned-taggers/1', { statusCode: 404 }).as('checkBanned')

        cy.visit('/')

        // Enter tagger ID 1
        cy.get('input[type="password"]').type('1')
        cy.get('button[type="submit"]').click()

        // Should navigate to tagger page
        cy.url().should('include', '/tagger')
        cy.contains('Tagger Dashboard').should('be.visible')
        cy.contains('Hello, Test Tagger').should('be.visible')
    })

    it('should show error for invalid tagger ID', () => {
        cy.intercept('GET', '**/taggers/999', { statusCode: 404 }).as('getInvalidTagger')

        cy.visit('/')

        cy.get('input[type="password"]').type('999')
        cy.get('button[type="submit"]').click()

        cy.contains('User not found or API unavailable').should('be.visible')
    })

    it('should show error for banned tagger', () => {
        cy.intercept('GET', '**/banned-taggers/2', { statusCode: 200 }).as('checkBanned')

        cy.visit('/')

        cy.get('input[type="password"]').type('2')
        cy.get('button[type="submit"]').click()

        cy.contains('You have not yet received tagging instructions!').should('be.visible')
    })

    it('should require tagger ID input', () => {
        cy.visit('/')

        cy.get('button[type="submit"]').click()

        cy.contains('Please enter your tagger ID').should('be.visible')
    })

    it('should navigate to admin page for admin user', () => {
        cy.intercept('GET', '**/taggers/3', {
            tagger_id: 3,
            tagger_name: 'Admin User',
            is_admin: true
        }).as('getAdminTagger')

        cy.intercept('GET', '**/banned-taggers/3', { statusCode: 404 }).as('checkBanned')

        cy.visit('/')

        cy.get('input[type="password"]').type('3')
        cy.get('button[type="submit"]').click()

        cy.url().should('include', '/admin')
        cy.contains('Admin Dashboard').should('be.visible')
    })
})
