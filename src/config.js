// Configuration loaded from environment variables
// See .env.example for available options

export const config = {
  // Company Branding
  companyName: import.meta.env.VITE_COMPANY_NAME || 'Your Company',
  companyTagline: import.meta.env.VITE_COMPANY_TAGLINE || 'Capitalization Table',
  logoPath: import.meta.env.VITE_LOGO_PATH || null,
  faviconPath: import.meta.env.VITE_FAVICON_PATH || '/favicon.ico',
  
  // Cap Table Configuration
  totalOptionPool: parseInt(import.meta.env.VITE_TOTAL_OPTION_POOL) || 10000000,
  expectedTotalShares: parseInt(import.meta.env.VITE_EXPECTED_TOTAL_SHARES) || 10000000,
  currentValuation: parseInt(import.meta.env.VITE_CURRENT_VALUATION) || 1000000,
  pricePerShare: parseFloat(import.meta.env.VITE_PRICE_PER_SHARE) || 0.10,
  founderPricePerShare: parseFloat(import.meta.env.VITE_FOUNDER_PRICE_PER_SHARE) || 0.001,
  
  // Primary Owner (for majority/compliance tracking)
  primaryOwnerName: import.meta.env.VITE_PRIMARY_OWNER_NAME || 'Founder',
  primaryOwnerMinOwnership: parseFloat(import.meta.env.VITE_PRIMARY_OWNER_MIN_OWNERSHIP) || 51,
}

export default config
