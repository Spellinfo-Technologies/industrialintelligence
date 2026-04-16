/**
 * Shared Internal Dashboard Styles
 * 
 * THIS FILE DEFINES THE BRAND-CONSISTENT STYLES FOR ALL INTERNAL DASHBOARDS
 * All internal pages should import and use these CSS variables
 * 
 * Brand Colors:
 * - arc-black: hsl(0 0% 2%) - Main background
 * - carbon-dark: hsl(0 0% 4%) - Card backgrounds
 * - neural-gold: hsl(47 98% 50%) - Primary accent
 * - signal-red: hsl(1 82% 35%) - Danger/critical
 */

export const internalDashboardStyles = `
  /* ========================================
     INTERNAL DASHBOARD BASE STYLES
     Brand-consistent with main app palette
     ======================================== */
  
  .internal-page {
    min-height: 100vh;
    background: hsl(0 0% 2%);
    background-image: radial-gradient(ellipse at 50% 0%, hsl(47 98% 50% / 0.03) 0%, transparent 50%);
    color: hsl(45 10% 96%);
    padding: 2rem;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    flex-wrap: wrap;
    gap: 1rem;
  }

  .page-header h1 {
    font-size: 1.75rem;
    font-weight: 700;
    margin: 0;
    background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 50%) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .page-header p {
    color: hsl(45 5% 45%);
    font-size: 0.875rem;
    margin: 0;
  }

  /* Cards */
  .card {
    background: hsl(0 0% 4%);
    border: 1px solid hsl(47 98% 50% / 0.1);
    border-radius: 12px;
    padding: 1.5rem;
  }

  .card:hover {
    border-color: hsl(47 98% 50% / 0.2);
    box-shadow: 0 10px 40px hsl(0 0% 0% / 0.3);
  }

  /* Buttons */
  .btn-primary {
    background: linear-gradient(135deg, hsl(47 98% 50%) 0%, hsl(38 92% 45%) 100%);
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    color: hsl(0 0% 2%);
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 30px hsl(47 98% 50% / 0.3);
  }

  .btn-small {
    background: hsl(0 0% 6%);
    border: 1px solid hsl(47 98% 50% / 0.15);
    padding: 0.375rem 0.75rem;
    border-radius: 4px;
    color: hsl(45 10% 96%);
    font-size: 0.75rem;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .btn-small:hover {
    background: hsl(47 98% 50% / 0.1);
    border-color: hsl(47 98% 50% / 0.3);
  }

  .btn-small.primary {
    background: hsl(47 98% 50%);
    color: hsl(0 0% 2%);
    border-color: hsl(47 98% 50%);
  }

  /* Tabs & Toggles */
  .filter-tabs, .view-toggle {
    display: flex;
    gap: 0.5rem;
    background: hsl(0 0% 6%);
    padding: 0.25rem;
    border-radius: 8px;
    border: 1px solid hsl(47 98% 50% / 0.1);
  }

  .tab, .view-toggle button {
    background: transparent;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 6px;
    color: hsl(45 5% 55%);
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .tab.active, .view-toggle button.active {
    background: hsl(47 98% 50%);
    color: hsl(0 0% 2%);
  }

  /* Tables */
  .data-table {
    background: hsl(0 0% 4%);
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid hsl(47 98% 50% / 0.1);
  }

  .data-table table {
    width: 100%;
    border-collapse: collapse;
  }

  .data-table th {
    text-align: left;
    padding: 1rem;
    font-size: 0.75rem;
    text-transform: uppercase;
    color: hsl(45 5% 45%);
    border-bottom: 1px solid hsl(47 98% 50% / 0.1);
    background: hsl(0 0% 3%);
  }

  .data-table td {
    padding: 1rem;
    border-bottom: 1px solid hsl(47 98% 50% / 0.05);
    color: hsl(45 10% 96%);
  }

  .data-table tr:hover {
    background: hsl(47 98% 50% / 0.02);
  }

  /* Badges */
  .badge {
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 500;
  }

  .badge-gold {
    background: hsl(47 98% 50% / 0.15);
    color: hsl(47 98% 50%);
  }

  .badge-green {
    background: hsl(142 76% 36% / 0.15);
    color: hsl(142 76% 45%);
  }

  .badge-amber {
    background: hsl(38 92% 50% / 0.15);
    color: hsl(38 92% 55%);
  }

  .badge-red {
    background: hsl(1 82% 35% / 0.15);
    color: hsl(1 82% 55%);
  }

  .badge-purple {
    background: hsl(280 65% 55% / 0.15);
    color: hsl(280 65% 65%);
  }

  /* Score Badge */
  .score-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 8px;
    font-weight: 700;
    font-size: 0.875rem;
    color: white;
  }

  .score-high { background: hsl(142 76% 36%); }
  .score-medium { background: hsl(47 98% 50%); color: hsl(0 0% 2%); }
  .score-low { background: hsl(1 82% 45%); }

  /* Summary Cards */
  .summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .summary-card {
    background: hsl(0 0% 4%);
    border: 1px solid hsl(47 98% 50% / 0.1);
    border-radius: 12px;
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
  }

  .summary-card.gold {
    border-color: hsl(47 98% 50% / 0.3);
    background: hsl(47 98% 50% / 0.05);
  }

  .summary-card.success {
    border-color: hsl(142 76% 36% / 0.3);
    background: hsl(142 76% 36% / 0.05);
  }

  .summary-card.danger {
    border-color: hsl(1 82% 35% / 0.3);
    background: hsl(1 82% 35% / 0.1);
  }

  .summary-card .label {
    font-size: 0.75rem;
    color: hsl(45 5% 45%);
    text-transform: uppercase;
  }

  .summary-card .value {
    font-size: 1.5rem;
    font-weight: 700;
    color: hsl(45 10% 96%);
  }

  /* Kanban Board */
  .kanban-board {
    display: flex;
    gap: 1rem;
    overflow-x: auto;
    padding-bottom: 1rem;
  }

  .kanban-column {
    min-width: 260px;
    background: hsl(0 0% 4%);
    border: 1px solid hsl(47 98% 50% / 0.1);
    border-radius: 12px;
    padding: 1rem;
  }

  .column-header {
    border-left: 3px solid hsl(47 98% 50%);
    padding-left: 0.75rem;
    margin-bottom: 1rem;
  }

  .column-cards {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .deal-card {
    background: hsl(0 0% 6%);
    border: 1px solid hsl(47 98% 50% / 0.08);
    border-radius: 8px;
    padding: 1rem;
    transition: all 0.3s ease;
  }

  .deal-card:hover {
    border-color: hsl(47 98% 50% / 0.2);
    box-shadow: 0 5px 20px hsl(0 0% 0% / 0.3);
  }

  .deal-card h4 {
    margin: 0 0 0.25rem 0;
    font-size: 0.875rem;
    color: hsl(45 10% 96%);
  }

  .deal-card .company {
    font-size: 0.75rem;
    color: hsl(45 5% 45%);
  }

  .deal-card .value {
    font-weight: 600;
    color: hsl(47 98% 50%);
    font-size: 0.875rem;
  }

  /* Loading */
  .internal-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background: hsl(0 0% 2%);
  }

  .internal-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid hsl(47 98% 50% / 0.2);
    border-top-color: hsl(47 98% 50%);
    border-radius: 50%;
    animation: internal-spin 1s linear infinite;
  }

  @keyframes internal-spin {
    to { transform: rotate(360deg); }
  }
`;

export default internalDashboardStyles;
