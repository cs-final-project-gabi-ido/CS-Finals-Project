describe('Tagger Page - Complete Tagging Workflow', () => {
    const testTaggerId = '1'

    beforeEach(() => {
        // Clear localStorage before each test to ensure clean state
        cy.window().then((win) => {
            win.localStorage.clear()
        })
        // No intercepts - test against real backend
    })

    it('should login with tagger ID 1 and navigate to tagger page', () => {
        // Visit login page
        cy.visit('/')

        // Enter tagger ID and login
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()

        // Should navigate to tagger page
        cy.url().should('include', '/tagger')

        // Should display tagger dashboard
        cy.contains('Tagger Dashboard').should('be.visible')
        cy.contains(`Hello, ${testTaggerName}`).should('be.visible')
    })

    it('should display tweets and allow tagging functionality', () => {
        // Login first
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()

        // Wait for page to load
        cy.contains('Tagger Dashboard', { timeout: 10000 }).should('be.visible')

        // Should display progress bar
        cy.contains('Progress').should('be.visible')

        // Should display first tweet
        cy.get('span').contains(/Tweet \d+/).should('be.visible')

        // Should display tag buttons
        cy.contains('✓ POSITIVE').should('be.visible')
        cy.contains('✗ NEGATIVE').should('be.visible')
        cy.contains('? UNSURE').should('be.visible')
    })

    it('should allow selecting POSITIVE tag and keywords', () => {
        // Login and wait for data
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.contains('Tagger Dashboard', { timeout: 10000 }).should('be.visible')

        // Click POSITIVE button
        cy.contains('✓ POSITIVE').click()

        // Should show keywords checkboxes
        cy.contains('Select features').should('be.visible')
        cy.get('input[type="checkbox"]').should('have.length', 3)
        cy.contains('service').should('be.visible')
        cy.contains('quality').should('be.visible')
        cy.contains('speed').should('be.visible')

        // Select some keywords
        cy.get('input[type="checkbox"]').first().check()
        cy.get('input[type="checkbox"]').last().check()

        // Submit should be enabled
        cy.contains('Submit').should('not.be.disabled')
    })

    it('should submit tag and update progress', () => {
        // Mock the tag submission with valid response body
        cy.intercept('POST', '**/tags/', {
            statusCode: 201,
            body: {
                tweet_id: 1,
                first_tagger_id: 1,
                label_first_tagger: 'POSITIVE',
                second_tagger_id: null,
                label_second_tagger: null,
                keywords_tagger_1: [],
                keywords_tagger_2: [],
                expert_tag: false
            }
        }).as('submitTag')
        cy.intercept('POST', '**/tag-logs/', {
            statusCode: 201,
            body: { id: 1, tagger_id: 1, tweet_id: 1, label: 'POSITIVE', keywords: [] }
        }).as('submitTagLog')

        // Login and wait for data
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.wait('@getTweets')
        cy.wait('@getTags')
        cy.wait('@getKeywords')

        // Tag first tweet as POSITIVE with keywords
        cy.contains('✓ POSITIVE').click()
        cy.get('input[type="checkbox"]').first().check()
        cy.contains('Submit').click()

        // Should show success message
        cy.contains('Tag submitted successfully!').should('be.visible')

        // Progress should update
        cy.contains('1 / 2').should('be.visible')

        // Should auto-advance to next tweet
        cy.contains('Tweet 2').should('be.visible')
        cy.contains('This is a negative tweet about bad experience.').should('be.visible')
    })

    it('should persist progress after page refresh', () => {
        // Mock the tag submission with valid response body
        cy.intercept('POST', '**/tags/', {
            statusCode: 201,
            body: {
                tweet_id: 1,
                first_tagger_id: 1,
                label_first_tagger: 'POSITIVE',
                second_tagger_id: null,
                label_second_tagger: null,
                keywords_tagger_1: [],
                keywords_tagger_2: [],
                expert_tag: false
            }
        }).as('submitTag')
        cy.intercept('POST', '**/tag-logs/', {
            statusCode: 201,
            body: { id: 1, tagger_id: 1, tweet_id: 1, label: 'POSITIVE', keywords: [] }
        }).as('submitTagLog')

        // Login and tag first tweet
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.wait('@getTweets')
        cy.wait('@getTags')
        cy.wait('@getKeywords')

        cy.contains('✓ POSITIVE').click()
        cy.get('input[type="checkbox"]').first().check()
        cy.contains('Submit').click()
        cy.contains('Tag submitted successfully!').should('be.visible')

        // Verify progress before refresh
        cy.contains('1 / 2').should('be.visible')

        // Refresh the page
        cy.reload()

        // Should still be logged in and on tagger page
        cy.url().should('include', '/tagger')
        cy.contains('Tagger Dashboard').should('be.visible')

        // Progress should persist
        cy.contains('1 / 2').should('be.visible')

        // Should be on the second tweet (auto-advanced)
        cy.contains('Tweet 2').should('be.visible')
    })

    it('should save tags to database and persist after logout/login', () => {
        // Mock the tag submission with valid response body
        cy.intercept('POST', '**/tags/', {
            statusCode: 201,
            body: {
                tweet_id: 1,
                first_tagger_id: 1,
                label_first_tagger: 'POSITIVE',
                second_tagger_id: null,
                label_second_tagger: null,
                keywords_tagger_1: [],
                keywords_tagger_2: [],
                expert_tag: false
            }
        }).as('submitTag')
        cy.intercept('POST', '**/tag-logs/', {
            statusCode: 201,
            body: { id: 1, tagger_id: 1, tweet_id: 1, label: 'POSITIVE', keywords: [] }
        }).as('submitTagLog')

        // Mock tags endpoint to return saved tags on subsequent calls
        cy.intercept('GET', '**/tags/', [
            {
                tweet_id: 1,
                first_tagger_id: 1,
                label_first_tagger: 'POSITIVE',
                keywords_tagger_1: ['service']
            }
        ]).as('getTagsWithData')

        // Login and tag first tweet
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.wait('@getTweets')
        cy.wait('@getTags')
        cy.wait('@getKeywords')

        cy.contains('✓ POSITIVE').click()
        cy.get('input[type="checkbox"]').first().check()
        cy.contains('Submit').click()
        cy.contains('Tag submitted successfully!').should('be.visible')

        // Logout
        cy.contains('Logout').click()

        // Should be back to login page
        cy.url().should('not.include', '/tagger')
        cy.get('input[type="password"]').should('be.visible')

        // Login again
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()

        // Should show the saved progress
        cy.contains('1 / 2').should('be.visible')

        // Should be on second tweet since first was already tagged
        cy.contains('Tweet 2').should('be.visible')
    })

    it('should handle NEGATIVE and UNSURE tags without keywords', () => {
        // Mock the tag submission with valid response body
        cy.intercept('POST', '**/tags/', {
            statusCode: 201,
            body: {
                tweet_id: 1,
                first_tagger_id: 1,
                label_first_tagger: 'NEGATIVE',
                second_tagger_id: null,
                label_second_tagger: null,
                keywords_tagger_1: [],
                keywords_tagger_2: [],
                expert_tag: false
            }
        }).as('submitTag')
        cy.intercept('POST', '**/tag-logs/', {
            statusCode: 201,
            body: { id: 1, tagger_id: 1, tweet_id: 1, label: 'NEGATIVE', keywords: [] }
        }).as('submitTagLog')

        // Login and wait for data
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.wait('@getTweets')
        cy.wait('@getTags')
        cy.wait('@getKeywords')

        // Tag as NEGATIVE (no keywords needed)
        cy.contains('✗ NEGATIVE').click()
        cy.contains('Submit').click()

        // Should show success message
        cy.contains('Tag submitted successfully!').should('be.visible')

        // Tag second tweet as UNSURE
        cy.contains('? UNSURE').click()
        cy.contains('Submit').click()

        // Should show success message
        cy.contains('Tag submitted successfully!').should('be.visible')

        // Progress should be complete
        cy.contains('2 / 2').should('be.visible')
        cy.contains('✓ Batch Complete!').should('be.visible')
    })

    it('should validate required keywords for POSITIVE tags', () => {
        // Login and wait for data
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.wait('@getTweets')
        cy.wait('@getTags')
        cy.wait('@getKeywords')

        // Select POSITIVE but don't select keywords
        cy.contains('✓ POSITIVE').click()
        cy.contains('Submit').click()

        // Should show validation error
        cy.contains('Please select at least one feature for POSITIVE tags.').should('be.visible')
    })

    it('should allow navigation between tweets', () => {
        // Login and wait for data
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.wait('@getTweets')
        cy.wait('@getTags')
        cy.wait('@getKeywords')

        // Should start on first tweet
        cy.contains('Tweet 1').should('be.visible')
        cy.contains('Previous').should('be.disabled')
        cy.contains('Next').should('not.be.disabled')

        // Navigate to next tweet
        cy.contains('Next').click()
        cy.contains('Tweet 2').should('be.visible')
        cy.contains('Previous').should('not.be.disabled')
        cy.contains('Next').should('be.disabled')

        // Navigate back
        cy.contains('Previous').click()
        cy.contains('Tweet 1').should('be.visible')
        cy.contains('Previous').should('be.disabled')
    })

    it('should copy tweet text to clipboard', () => {
        // Login and wait for data
        cy.visit('/')
        cy.get('input[type="password"]').type(testTaggerId)
        cy.get('button[type="submit"]').click()
        cy.wait('@getTweets')
        cy.wait('@getTags')
        cy.wait('@getKeywords')

        // Click copy button
        cy.get('button[title="Copy tweet text to clipboard"]').click()

        // Should show success message
        cy.contains('Text copied to clipboard!').should('be.visible')
    })
})
