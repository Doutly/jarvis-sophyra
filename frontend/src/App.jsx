import { useEffect, useState } from 'react';
import {
  Activity, ArrowUpRight, Bot, BriefcaseBusiness, CheckCircle2, ChevronRight,
  CircleDollarSign, Code2, LayoutDashboard, Lightbulb, Megaphone, Mic,
  Send, ShieldCheck, Users, Wallet, Workflow
} from 'lucide-react';

const API = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api`;

const iconMap = {
  strategy: BriefcaseBusiness,
  engineering: Code2,
  operations: Workflow,
  marketing: Megaphone,
  finance: Wallet,
  sales: CircleDollarSign,
  product: Lightbulb,
  people: Users
};

function App() {
  const [agents, setAgents] = useState([]);
  const [metrics, setMetrics] = useState({ conversations: 0, openRecommendations: 0, pendingApprovals: 0 });
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Good day. I'm JARVIS, Sophyra's AI co-founder operating partner. I can help you think through strategy, product, engineering, operations, marketing, finance, sales and people. I don't yet have access to company systems, so I'll clearly distinguish known information from assumptions. What should we work on?"
    }
  ]);
  const [input, setInput] = useState('');
  const [department, setDepartment] = useState('strategy');
  const [conversationId, setConversationId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('demo');
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    Promise.all([
      fetch(`${API}/agents`).then((r) => r.json()),
      fetch(`${API}/dashboard`).then((r) => r.json()),
      fetch(`${API}/health`).then((r) => r.json())
    ]).then(([agentData, dashboard, health]) => {
      setAgents(agentData.agents || []);
      setMetrics(dashboard.metrics || metrics);
      setApiStatus(health.status === 'ok' ? 'online' : 'degraded');
    }).catch(() => setApiStatus('offline'));
  }, []);

  async function sendMessage(event) {
    event.preventDefault();
    const message = input.trim();
    if (!message || busy) return;

    setMessages((current) => [...current, { role: 'user', content: message }]);
    setInput('');
    setBusy(true);

    try {
      const response = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, conversationId, department })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Request failed');
      setConversationId(data.conversationId);
      setMode(data.mode || 'demo');
      setMessages((current) => [...current, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      setMessages((current) => [...current, {
        role: 'assistant',
        content: `I couldn't reach the JARVIS backend: ${error.message}. Check that the API and database are running.`
      }]);
    } finally {
      setBusy(false);
    }
  }

  const quickPrompts = [
    'Prepare a company-wide weekly priority review.',
    'Identify the information we need for a revenue growth plan.',
    'Create a 30-day product strategy review for Sophyra.',
    'What should we measure across all departments?'
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Bot size={23} /></div>
          <div><strong>JARVIS</strong><span>SOPHYRA CO-FOUNDER</span></div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <button className="nav-item active"><LayoutDashboard size={17} /> Command center</button>
        <button className="nav-item" onClick={() => setDepartment('strategy')}><BriefcaseBusiness size={17} /> Strategy room</button>
        <button className="nav-item" onClick={() => setDepartment('operations')}><Workflow size={17} /> Operations</button>
        <button className="nav-item" onClick={() => setDepartment('product')}><Lightbulb size={17} /> Product</button>

        <div className="nav-label agents-label">AI EXECUTIVES</div>
        <div className="agent-list">
          {agents.map((agent) => {
            const Icon = iconMap[agent.department] || Bot;
            return (
              <button key={agent.id} className={`agent-item ${department === agent.department ? 'selected' : ''}`}
                onClick={() => setDepartment(agent.department)}>
                <Icon size={16} /><span>{agent.name}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <div className="status-line"><span className={`status-dot ${apiStatus}`} /> API {apiStatus}</div>
          <div className="sidebar-note">Independent development environment<br/>No Sophyra production connection</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><span className="eyebrow">SOPHYRA / FOUNDER WORKSPACE</span><h1>Command center</h1></div>
          <div className="top-actions">
            <span className={`mode-pill ${mode}`}>{mode === 'live' ? 'AI connected' : 'Demo mode'}</span>
            <div className="avatar">F</div>
          </div>
        </header>

        <section className="welcome-row">
          <div>
            <div className="welcome-kicker"><span className="pulse" /> YOUR AI OPERATING PARTNER</div>
            <h2>Let's move <em>Sophyra</em> forward.</h2>
            <p>Strategy, product, people and execution — one founder workspace.</p>
          </div>
          <div className="date-card"><Activity size={18}/><span>Founder operating system</span></div>
        </section>

        <section className="metrics-grid">
          <Metric icon={Workflow} label="Conversations" value={metrics.conversations} note="JARVIS sessions" />
          <Metric icon={Lightbulb} label="Recommendations" value={metrics.openRecommendations} note="Open proposals" />
          <Metric icon={ShieldCheck} label="Pending approvals" value={metrics.pendingApprovals} note="Awaiting founder review" />
          <Metric icon={Activity} label="System status" value={apiStatus === 'online' ? 'Online' : '—'} note="API connectivity" />
        </section>

        <section className="workspace-grid">
          <div className="chat-panel panel">
            <div className="panel-heading">
              <div><div className="panel-title"><Bot size={19}/> Talk to JARVIS</div><p>Work through a decision or ask for a company review.</p></div>
              <span className="secure-label"><ShieldCheck size={14}/> Approval-led</span>
            </div>

            <div className="department-select">
              <label htmlFor="department">Perspective</label>
              <select id="department" value={department} onChange={(e) => setDepartment(e.target.value)}>
                {agents.map((agent) => <option key={agent.id} value={agent.department}>{agent.name}</option>)}
              </select>
            </div>

            <div className="messages">
              {messages.map((message, index) => (
                <div key={index} className={`message ${message.role}`}>
                  <div className="message-avatar">{message.role === 'assistant' ? <Bot size={17}/> : 'F'}</div>
                  <div className="message-content"><span>{message.role === 'assistant' ? 'JARVIS' : 'YOU'}</span><p>{message.content}</p></div>
                </div>
              ))}
              {busy && <div className="typing">JARVIS is thinking<span>•••</span></div>}
            </div>

            <form className="composer" onSubmit={sendMessage}>
              <textarea value={input} onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(e); } }}
                placeholder="Ask JARVIS about Sophyra's strategy, product, operations..." rows="2" />
              <div className="composer-footer"><span>Enter to send · Shift + Enter for a new line</span><button disabled={busy || !input.trim()}><Send size={16}/></button></div>
            </form>
          </div>

          <div className="right-column">
            <div className="panel quick-panel">
              <div className="panel-title"><Lightbulb size={18}/> Founder prompts</div>
              <p className="muted">Start with a useful company-level question.</p>
              {quickPrompts.map((prompt) => (
                <button key={prompt} className="prompt-button" onClick={() => setInput(prompt)}>
                  <span>{prompt}</span><ChevronRight size={16}/>
                </button>
              ))}
            </div>

            <div className="panel principles-panel">
              <div className="panel-title"><ShieldCheck size={18}/> Operating principles</div>
              <Principle title="Evidence before claims" text="JARVIS won't invent company metrics or completed work." />
              <Principle title="Recommend, then ask" text="Consequential actions require explicit approval." />
              <Principle title="Founder stays in control" text="No external action tools are enabled in this starter." />
            </div>

            <div className="integration-card">
              <div className="integration-icon"><BriefcaseBusiness size={19}/></div>
              <div><strong>Company integrations</strong><p>Not connected yet. We'll add approved read-only sources in a later milestone.</p></div>
              <ArrowUpRight size={16}/>
            </div>
          </div>
        </section>
        <footer>JARVIS for Sophyra <span>Independent development build · v0.1.0</span></footer>
      </main>
    </div>
  );
}

function Metric({ icon: Icon, label, value, note }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{note}</small></div>;
}

function Principle({ title, text }) {
  return <div className="principle"><CheckCircle2 size={16}/><div><strong>{title}</strong><p>{text}</p></div></div>;
}

export default App;
