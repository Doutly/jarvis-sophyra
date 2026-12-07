export const agents = [
  { id: 'ceo', name: 'CEO / Strategy', department: 'strategy', description: 'Company strategy, priorities, opportunities and decision support.' },
  { id: 'cto', name: 'CTO / Engineering', department: 'engineering', description: 'Architecture, engineering quality, infrastructure and technical risk.' },
  { id: 'coo', name: 'COO / Operations', department: 'operations', description: 'Execution, processes, coordination, blockers and operating rhythm.' },
  { id: 'cmo', name: 'CMO / Marketing', department: 'marketing', description: 'Positioning, content, campaigns, acquisition and marketing analysis.' },
  { id: 'cfo', name: 'CFO / Finance', department: 'finance', description: 'Budgets, expenses, cash-flow analysis and financial planning.' },
  { id: 'cro', name: 'CRO / Sales', department: 'sales', description: 'Pipeline, partnerships, customer segments and revenue growth.' },
  { id: 'cpo', name: 'CPO / Product', department: 'product', description: 'Product strategy, roadmap, feature discovery and user feedback.' },
  { id: 'chro', name: 'CHRO / People', department: 'people', description: 'Hiring plans, role design, onboarding and people operations.' }
];

export function findAgent(agentId) {
  return agents.find((agent) => agent.id === agentId);
}
