import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, DollarSign, Plus, Trash2 } from 'lucide-react';

const BudgetPlanner = () => {
  const navigate = useNavigate();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newBudget, setNewBudget] = useState({ title: '', totalBudget: 1000 });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/auth');

    fetch('http://localhost:5000/api/budget', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) setBudgets(data.budgets);
        setLoading(false);
      });
  }, [navigate]);

  const createBudget = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/api/budget', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newBudget)
      });
      const data = await res.json();
      if (data.success) {
        setBudgets([data.budget, ...budgets]);
        setShowNewForm(false);
        setNewBudget({ title: '', totalBudget: 1000 });
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading budgets...</div>;

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Budget Planner</h1>
        <button className="btn-primary" onClick={() => setShowNewForm(!showNewForm)}>
          <Plus size={20} style={{ display: 'inline', verticalAlign: 'middle' }} /> New Budget
        </button>
      </div>

      {showNewForm && (
        <form className="card" onSubmit={createBudget} style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Trip Title</label>
            <input type="text" className="search-input" style={{ width: '100%' }} required value={newBudget.title} onChange={e => setNewBudget({...newBudget, title: e.target.value})} />
          </div>
          <div style={{ width: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Total Budget ($)</label>
            <input type="number" className="search-input" style={{ width: '100%' }} required min="100" value={newBudget.totalBudget} onChange={e => setNewBudget({...newBudget, totalBudget: Number(e.target.value)})} />
          </div>
          <button type="submit" className="btn-primary" style={{ height: '48px' }}>Create</button>
        </form>
      )}

      {budgets.length === 0 ? (
        <div className="card" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <DollarSign size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3>No budgets created yet</h3>
          <p>Track your trip expenses and avoid overspending.</p>
        </div>
      ) : (
        <div className="grid-3">
          {budgets.map(budget => {
            const spent = budget.expenses.reduce((sum, e) => sum + e.amount, 0);
            const remaining = budget.totalBudget - spent;
            const progress = Math.min((spent / budget.totalBudget) * 100, 100);
            
            return (
              <div key={budget._id} className="card" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{budget.title}</h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Budget: ${budget.totalBudget}</span>
                  <span style={{ fontWeight: 600, color: remaining < 0 ? 'var(--danger)' : 'var(--success)' }}>
                    {remaining < 0 ? `Over by $${Math.abs(remaining)}` : `$${remaining} left`}
                  </span>
                </div>
                
                <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden', marginBottom: '1.5rem' }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${progress}%`, 
                    background: progress > 90 ? 'var(--danger)' : progress > 75 ? 'var(--warning)' : 'var(--success)' 
                  }}></div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <h4 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Recent Expenses</h4>
                  {budget.expenses.length === 0 ? (
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>No expenses recorded.</p>
                  ) : (
                    budget.expenses.slice(-3).map(e => (
                      <div key={e._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                        <span>{e.description}</span>
                        <span style={{ fontWeight: 600 }}>${e.amount}</span>
                      </div>
                    ))
                  )}
                </div>
                
                <button className="btn-primary" style={{ width: '100%', marginTop: '1.5rem', background: 'transparent', color: 'var(--accent-primary)', border: '1px solid var(--accent-primary)' }}>
                  Manage Expenses
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BudgetPlanner;
