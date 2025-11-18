// app.js
import { onAuthChange } from './firebase-auth.js';

const routes = {
  '/': 'auth.html',           // root redirects to login/register
  'auth.html': 'auth.html',   // login/register page
  'portfolio.html': 'portfolio.html' // protected portfolio page
};

// Helper to get current page filename
function getCurrentPage() {
  const path = window.location.pathname;
  return path.split('/').pop() || '/';
}

// Main routing logic
onAuthChange(user => {
  const currentPage = getCurrentPage();

  // If user is logged in
  if (user) {
    if (currentPage === 'auth.html' || currentPage === '/') {
      // Redirect logged-in user to portfolio
      window.location.href = 'portfolio.html';
    }
    // Otherwise allow access (portfolio.html)
  } 
  // If user is NOT logged in
  else {
    if (currentPage === 'portfolio.html' || currentPage === '/') {
      // Redirect non-logged-in user to login
      window.location.href = 'auth.html';
    }
    // Otherwise allow access (auth.html)
  }
});

