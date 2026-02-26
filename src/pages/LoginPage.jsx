import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CreditCard, Eye, EyeOff, UserPlus, LogIn, ShieldCheck, ArrowLeft } from 'lucide-react';
import './LoginPage.css';

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // login | signup | pending
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    } finally { setLoading(false); }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await signup(email, password, fullName);
      setMode('pending');
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') setError(detail);
      else if (Array.isArray(detail)) setError(detail.map(d => d.msg).join(', '));
      else setError('Signup failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand"><CreditCard size={28} /><h1>CheckPrint</h1></div>

        {/* LOGIN */}
        {mode === 'login' && (
          <>
            <p className="login-subtitle">Sign in to your account</p>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="password-field">
                  <input type={showPw ? 'text' : 'password'} className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
                  <button type="button" className="password-toggle" onClick={() => setShowPw(!showPw)}>{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
              </div>
              <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
                {loading ? <span className="spinner" /> : <><LogIn size={16} /> Sign in</>}
              </button>
            </form>
            <div className="login-switch"><p>Don't have an account? <button type="button" onClick={() => { setMode('signup'); setError(''); }}>Sign up</button></p></div>
          </>
        )}

        {/* SIGNUP */}
        {mode === 'signup' && (
          <>
            <p className="login-subtitle">Create a new account</p>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSignup}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Doe" required autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="password-field">
                  <input type={showPw ? 'text' : 'password'} className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" required minLength={6} />
                  <button type="button" className="password-toggle" onClick={() => setShowPw(!showPw)}>{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
              </div>
              <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
                {loading ? <span className="spinner" /> : <><UserPlus size={16} /> Create Account</>}
              </button>
            </form>
            <div className="login-switch"><p>Already have an account? <button type="button" onClick={() => { setMode('login'); setError(''); }}>Sign in</button></p></div>
          </>
        )}

        {/* PENDING APPROVAL */}
        {mode === 'pending' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 8 }}><ShieldCheck size={40} style={{ color: '#22c55e' }} /></div>
            <p className="login-subtitle" style={{ textAlign: 'center' }}>Account Created!</p>
            <div className="alert alert-info" style={{ textAlign: 'center' }}>
              Your account is pending admin approval. You'll be able to log in once an admin activates your account.
            </div>
            <button className="btn btn-primary login-btn" onClick={() => { setMode('login'); setError(''); }}>
              <ArrowLeft size={16} /> Back to Login
            </button>
          </>
        )}
      </div>
    </div>
  );
}
