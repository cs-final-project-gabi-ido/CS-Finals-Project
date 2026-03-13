describe('React App - Smoke Tests', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should load the home page', () => {
    cy.get('body').should('exist');
  });

  it('should have the main app component', () => {
    cy.get('#root').should('exist');
  });

  it('should not have any console errors', () => {
    cy.window().then((win) => {
      cy.spy(win.console, 'error');
      cy.get('body').then(() => {
        expect(win.console.error).not.to.be.called;
      });
    });
  });
});
