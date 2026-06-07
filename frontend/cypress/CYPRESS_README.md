# Cypress testing configuration & guide

## Setup
Cypress has been integrated into your frontend project for end-to-end (e2e) testing.

## Running Tests

### Interactive Mode (Opens Cypress UI)
```bash
npm run test:e2e
```

### Headless Mode (Runs tests without UI)
```bash
npm run test:e2e:run
```

## Test Structure
- **cypress/e2e/** - Contains all e2e test files (*.cy.js)
- **cypress/support/e2e.js** - Global setup and helpers for tests
- **cypress.config.js** - Cypress configuration

# Cypress testing configuration & guide

## Setup
Cypress has been integrated into your frontend project for end-to-end (e2e) testing.

## Running Tests

### Interactive Mode (Opens Cypress UI)
```bash
npm run test:e2e
```

### Headless Mode (Runs tests without UI)
```bash
npm run test:e2e:run
```

## Test Structure
- **cypress/e2e/** - Contains all e2e test files (*.cy.js)
- **cypress/support/e2e.js** - Global setup and helpers for tests
- **cypress.config.js** - Cypress configuration

## Test Files
- **smoke.cy.js** - Basic smoke tests to ensure app loads
- **login.cy.js** - Login page functionality tests (including tagger ID 1)
- **navigation.cy.js** - Navigation-related tests
- **tagger-workflow.cy.js** - **Comprehensive tagging workflow tests** covering:
  - Login with tagger ID 1
  - Tag selection and keyword assignment
  - Progress tracking and persistence
  - Page refresh behavior
## Tagger Workflow Test Coverage

The `tagger-workflow.cy.js` file implements comprehensive tests for your specific requirements:

### ✅ Login with Tagger ID 1
- Tests successful login with tagger ID "1"
- Verifies navigation to tagger dashboard
- Confirms user name display

### ✅ Tag Functionality Validation
- Tests POSITIVE, NEGATIVE, and UNSURE tag selection
- Validates keyword selection for POSITIVE tags
- Tests form validation (required keywords for POSITIVE)
- Verifies tag submission to database

### ✅ Progress Persistence After Refresh
- Tests that progress bar updates after tagging
- Verifies tweet count changes (e.g., "1 / 2")
- Confirms data persists after page refresh
- Tests auto-advancement to next tweet

### ✅ Data Persistence After Logout
- Tests that tags are saved to database during logout
- Verifies progress is restored after re-login
- Confirms tagged tweets remain marked as completed

### Additional Features Tested
- Navigation between tweets (Previous/Next buttons)
- Copy tweet text to clipboard functionality
- Batch completion when all tweets are tagged
- Error handling and validation messages

## How to Write Tests

### Basic Test Template
```javascript
describe('Feature Name', () => {
  beforeEach(() => {
    cy.visit('/'); // Navigate to your app
  });

  it('should do something', () => {
    cy.get('selector').should('exist');
    cy.get('button').click();
    cy.get('element').should('be.visible');
  });
});
```

### Common Cypress Commands
- `cy.visit('/')` - Navigate to URL
- `cy.get('selector')` - Find elements
- `cy.contains('text')` - Find by text
- `cy.click()` - Click element
- `cy.type('text')` - Type text
- `cy.should('exist')` - Assert condition
- `cy.wait(1000)` - Wait for milliseconds
- `cy.intercept()` - Mock API calls

## Configuration
- **baseUrl**: http://localhost:5173 (Vite dev server)
- **Viewport**: 1280x720
- **Timeouts**: 5s default

## Tips
1. Make sure your frontend dev server is running before running tests
2. Use data-testid attributes for reliable element selection
3. Avoid testing implementation details; test user behavior
4. Keep tests isolated and independent

## Resources
- [Cypress Documentation](https://docs.cypress.io)
- [Best Practices](https://docs.cypress.io/guides/references/best-practices)
