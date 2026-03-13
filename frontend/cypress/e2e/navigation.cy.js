describe('Navigation Tests', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    it('should render the app', () => {
        cy.get('body').should('be.visible');
    });

    // Add navigation tests specific to your app structure
});
