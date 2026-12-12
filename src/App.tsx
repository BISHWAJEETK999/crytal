import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  FileText,
  LogOut,
  Menu,
  MessageSquareText,
  Plus,
  Quote,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Role = 'manager' | 'employee';
type View = 'overview' | 'reviews' | 'team';
type ScoreKey = 'outputQuality' | 'attendance' | 'teamwork';
type Scores = Record<ScoreKey, number>;

type Employee = {
  id: string;
  full_name: string;
  email: string;
  role_title: string;
  department: string;
  avatar_color: string;
};

type Review = {
  id: string;
  employee_id: string;
  review_month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
  manager_name: string;
  created_at: string;
};

type User = {
  name: string;
  email: string;
  role: Role;
  employeeId?: string;
};

const managerUser: User = { name: 'Morgan Lee', email: 'manager@crystal.group', role: 'manager' };

const scoreLabels: Record<ScoreKey, string> = {
  outputQuality: 'Output quality',
  attendance: 'Attendance',
  teamwork: 'Teamwork',
};

const fallbackEmployees: Employee[] = [
  { id: 'avery', full_name: 'Avery Morgan', email: 'avery@crystal.group', role_title: 'Product Designer', department: 'Product', avatar_color: 'teal' },
  { id: 'jordan', full_name: 'Jordan Ellis', email: 'jordan@crystal.group', role_title: 'Operations Lead', department: 'Operations', avatar_color: 'amber' },
  { id: 'samira', full_name: 'Samira Patel', email: 'samira@crystal.group', role_title: 'Frontend Engineer', department: 'Engineering', avatar_color: 'blue' },
  { id: 'theo', full_name: 'Theo Bennett', email: 'theo@crystal.group', role_title: 'Client Partner', department: 'Growth', avatar_color: 'rose' },
  { id: 'maya', full_name: 'Maya Chen', email: 'maya@crystal.group', role_title: 'Content Strategist', department: 'Marketing', avatar_color: 'violet' },
];

const fallbackReviews: Review[] = [
  { id: 'review-1', employee_id: 'avery', review_month: '2026-01-01', output_quality: 4, attendance: 5, teamwork: 4, comment: 'Avery brought strong structure to the onboarding refresh and made space for thoughtful critique. Keep sharing early drafts with the wider team.', manager_name: 'Morgan Lee', created_at: '2026-01-31T10:00:00Z' },
  { id: 'review-2', employee_id: 'avery', review_month: '2026-02-01', output_quality: 5, attendance: 5, teamwork: 5, comment: 'A standout month. The new component library is already reducing rework, and Avery has become a reliable partner across product and engineering.', manager_name: 'Morgan Lee', created_at: '2026-02-28T10:00:00Z' },
  { id: 'review-3', employee_id: 'avery', review_month: '2026-03-01', output_quality: 4, attendance: 4, teamwork: 5, comment: 'Great momentum on the research synthesis. The next step is to turn the strongest insights into a concise set of decisions for the roadmap.', manager_name: 'Morgan Lee', created_at: '2026-03-31T10:00:00Z' },
];

const initialScores: Scores = { outputQuality: 4, attendance: 4, teamwork: 4 };
const demoReviewMonth = '2026-03';

const monthLabel = (date: string) => new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(`${date.slice(0, 7)}-15T12:00:00`));
const shortMonth = (date: string) => new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date(`${date.slice(0, 7)}-15T12:00:00`));
const averageScore = (review: Review) => (review.output_quality + review.attendance + review.teamwork) / 3;
const initials = (name: string) => name.split(' ').map((part) => part[0]).join('').slice(0, 2);

function App() {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('crystal-people-user');
    return storedUser ? JSON.parse(storedUser) as User : null;
  });
  const [employees, setEmployees] = useState<Employee[]>(fallbackEmployees);
  const [reviews, setReviews] = useState<Review[]>(fallbackReviews);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadWorkspace = async () => {
      const [employeeResult, reviewResult] = await Promise.all([
        supabase.from('employees').select('*').order('full_name'),
        supabase.from('monthly_reviews').select('*').order('review_month', { ascending: false }),
      ]);

      if (!employeeResult.error && employeeResult.data?.length) setEmployees(employeeResult.data as Employee[]);
      if (!reviewResult.error && reviewResult.data?.length) setReviews(reviewResult.data as Review[]);
      setIsLoading(false);
    };

    void loadWorkspace();
  }, []);

  const handleLogin = (nextUser: User) => {
    localStorage.setItem('crystal-people-user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('crystal-people-user');
    setUser(null);
  };

  if (!user) return <LoginScreen employees={employees} onLogin={handleLogin} />;
  if (isLoading) return <LoadingScreen />;

  return user.role === 'manager' ? (
    <ManagerShell employees={employees} reviews={reviews} user={user} onLogout={handleLogout} onReviewsChange={setReviews} />
  ) : (
    <EmployeeShell employee={employees.find((person) => person.id === user.employeeId) ?? employees[0]} reviews={reviews} onLogout={handleLogout} />
  );
}

function LoginScreen({ employees, onLogin }: { employees: Employee[]; onLogin: (user: User) => void }) {
  const [mode, setMode] = useState<Role>('manager');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(employees[0]?.id ?? 'avery');

  const loginAsEmployee = () => {
    const employee = employees.find((person) => person.id === selectedEmployeeId) ?? employees[0];
    if (employee) onLogin({ name: employee.full_name, email: employee.email, role: 'employee', employeeId: employee.id });
  };

  return (
    <main className="login-page">
      <section className="login-story">
        <div className="brand-lockup light-brand"><span className="brand-mark"><Sparkles size={17} /></span><span>crystal people</span></div>
        <div className="story-copy">
          <p className="eyebrow light-eyebrow">People, in progress</p>
          <h1>Make every month a little more meaningful.</h1>
          <p className="story-lede">A calmer way to keep performance conversations clear, specific, and human.</p>
        </div>
        <div className="story-note"><Quote size={18} /><span>“The best feedback gives people a next step they can actually feel.”</span></div>
        <div className="story-footer"><span>Crystal Group</span><span>Internal workspace</span><span>2026</span></div>
      </section>

      <section className="login-panel">
        <div className="login-content">
          <div className="mobile-brand brand-lockup"><span className="brand-mark"><Sparkles size={17} /></span><span>crystal people</span></div>
          <div className="login-heading"><p className="eyebrow">Welcome back</p><h2>Sign in to your workspace</h2><p>Choose a demo profile to explore the experience.</p></div>
          <div className="role-switcher" role="tablist" aria-label="Choose a role">
            <button className={mode === 'manager' ? 'active' : ''} onClick={() => setMode('manager')}><BarChart3 size={17} /> Manager</button>
            <button className={mode === 'employee' ? 'active' : ''} onClick={() => setMode('employee')}><Users size={17} /> Employee</button>
          </div>
          {mode === 'manager' ? (
            <button className="profile-option selected-profile" onClick={() => onLogin(managerUser)}>
              <span className="avatar avatar-navy">ML</span><span className="profile-info"><strong>Morgan Lee</strong><small>People manager · All teams</small></span><ArrowRight size={18} />
            </button>
          ) : (
            <div className="employee-login-select"><label htmlFor="employee-login">Select an employee</label><div className="select-wrap"><select id="employee-login" value={selectedEmployeeId} onChange={(event) => setSelectedEmployeeId(event.target.value)}>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.full_name} · {employee.role_title}</option>)}</select><ChevronDown size={16} /></div><button className="primary-button full-button" onClick={loginAsEmployee}>Continue as employee <ArrowRight size={17} /></button></div>
          )}
          <p className="login-footnote"><CircleHelp size={15} /> This is a prototype with demo profiles. No password required.</p>
        </div>
        <div className="login-panel-footer"><span>Protected internal workspace</span><span className="status-dot"><i /> Live prototype</span></div>
      </section>
    </main>
  );
}

function LoadingScreen() {
  return <div className="loading-screen"><span className="brand-mark"><Sparkles size={17} /></span><span className="loading-pulse">Preparing your workspace…</span></div>;
}

function ManagerShell({ employees, reviews, user, onLogout, onReviewsChange }: { employees: Employee[]; reviews: Review[]; user: User; onLogout: () => void; onReviewsChange: (reviews: Review[]) => void }) {
  const [activeView, setActiveView] = useState<View>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(employees[0]?.id ?? '');
  const [reviewPanelOpen, setReviewPanelOpen] = useState(false);

  const selectedEmployee = employees.find((employee) => employee.id === selectedEmployeeId) ?? employees[0];
  const currentMonth = demoReviewMonth;
  const reviewedThisMonth = employees.filter((employee) => reviews.some((review) => review.employee_id === employee.id && review.review_month.slice(0, 7) === currentMonth)).length;
  const allAverages = reviews.map(averageScore);
  const teamAverage = allAverages.length ? allAverages.reduce((total, value) => total + value, 0) / allAverages.length : 0;

  const openReview = (employeeId: string) => {
    setSelectedEmployeeId(employeeId);
    setReviewPanelOpen(true);
  };

  const navigate = (view: View) => {
    setActiveView(view);
    setMobileNavOpen(false);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'open' : ''}`}>
        <div className="sidebar-top"><div className="brand-lockup"><span className="brand-mark"><Sparkles size={17} /></span><span>crystal people</span></div><button className="sidebar-close" onClick={() => setMobileNavOpen(false)}><X size={18} /></button></div>
        <div className="workspace-label">Workspace</div>
        <nav className="main-nav">
          <button className={activeView === 'overview' ? 'active' : ''} onClick={() => navigate('overview')}><BarChart3 size={18} /> Overview</button>
          <button className={activeView === 'reviews' ? 'active' : ''} onClick={() => navigate('reviews')}><ClipboardCheck size={18} /> Monthly reviews <span className="nav-count">{employees.length - reviewedThisMonth}</span></button>
          <button className={activeView === 'team' ? 'active' : ''} onClick={() => navigate('team')}><Users size={18} /> Team</button>
        </nav>
        <div className="sidebar-bottom"><div className="mini-tip"><Sparkles size={16} /><div><strong>Make feedback useful</strong><span>Specific beats perfect.</span></div></div><button className="user-menu"><span className="avatar avatar-navy small-avatar">ML</span><span><strong>{user.name}</strong><small>Manager</small></span><ChevronDown size={15} /></button><button className="logout-button" onClick={onLogout}><LogOut size={16} /> Sign out</button></div>
      </aside>
      {mobileNavOpen && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <div className="main-area">
        <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNavOpen(true)}><Menu size={20} /></button><div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>{activeView === 'overview' ? 'Overview' : activeView === 'reviews' ? 'Monthly reviews' : 'Team directory'}</strong></div><div className="topbar-actions"><span className="date-chip"><Clock3 size={15} /> March 2026</span><button className="icon-button" aria-label="Help"><CircleHelp size={18} /></button><button className="top-avatar">ML</button></div></header>
        <main className="page-content">
          {activeView === 'overview' && <ManagerOverview employees={employees} reviews={reviews} reviewedThisMonth={reviewedThisMonth} teamAverage={teamAverage} onReview={openReview} onViewReviews={() => navigate('reviews')} />}
          {activeView === 'reviews' && <ManagerReviews employees={employees} reviews={reviews} currentMonth={currentMonth} onReview={openReview} />}
          {activeView === 'team' && <TeamDirectory employees={employees} reviews={reviews} onReview={openReview} />}
        </main>
      </div>
      {reviewPanelOpen && selectedEmployee && <ReviewDrawer employee={selectedEmployee} reviews={reviews} onClose={() => setReviewPanelOpen(false)} onSaved={(newReview) => { onReviewsChange([newReview, ...reviews.filter((review) => review.id !== newReview.id)]); setReviewPanelOpen(false); }} />}
    </div>
  );
}

function ManagerOverview({ employees, reviews, reviewedThisMonth, teamAverage, onReview, onViewReviews }: { employees: Employee[]; reviews: Review[]; reviewedThisMonth: number; teamAverage: number; onReview: (id: string) => void; onViewReviews: () => void }) {
  const currentMonth = demoReviewMonth;
  const pending = employees.filter((employee) => !reviews.some((review) => review.employee_id === employee.id && review.review_month.slice(0, 7) === currentMonth));
  const latestReviews = reviews.filter((review) => review.review_month.slice(0, 7) === currentMonth).slice(0, 4);

  return <>
    <div className="page-intro"><div><p className="eyebrow">Monday, March 16, 2026</p><h1>Good morning, Morgan<span className="text-teal">.</span></h1><p className="page-subtitle">Here’s the pulse of your team this month.</p></div><button className="primary-button" onClick={() => onReview(pending[0]?.id ?? employees[0].id)}><Plus size={17} /> Start a review</button></div>
    <section className="metric-grid"><MetricCard icon={<ClipboardCheck size={19} />} label="Reviews this month" value={`${reviewedThisMonth}/${employees.length}`} note={reviewedThisMonth === employees.length ? 'All caught up' : `${employees.length - reviewedThisMonth} still to go`} tone="teal" /><MetricCard icon={<TrendingUp size={19} />} label="Team average" value={teamAverage ? teamAverage.toFixed(1) : '—'} note="Across all check-ins" tone="blue" /><MetricCard icon={<Target size={19} />} label="Focus area" value="Teamwork" note="Most room to grow" tone="amber" /></section>
    <div className="content-grid two-thirds-grid"><section className="panel team-progress-panel"><div className="panel-header"><div><p className="eyebrow">Team pulse</p><h2>Monthly progress</h2></div><button className="text-button" onClick={onViewReviews}>View all <ArrowRight size={15} /></button></div><div className="progress-list">{employees.map((employee) => { const employeeReview = reviews.find((review) => review.employee_id === employee.id && review.review_month.slice(0, 7) === currentMonth); return <div className="progress-row" key={employee.id}><Avatar employee={employee} /><div className="progress-person"><strong>{employee.full_name}</strong><span>{employee.role_title}</span></div>{employeeReview ? <><div className="progress-track"><span style={{ width: `${(averageScore(employeeReview) / 5) * 100}%` }} /></div><span className="score-value">{averageScore(employeeReview).toFixed(1)}</span><span className="review-status complete"><Check size={13} /> Reviewed</span></> : <><div className="progress-track muted-track"><span /></div><span className="score-value muted-score">—</span><button className="review-now" onClick={() => onReview(employee.id)}>Review <ArrowRight size={14} /></button></>}</div>})}</div></section><section className="panel insight-panel"><div className="insight-top"><span className="insight-icon"><Sparkles size={17} /></span><span className="ai-label">AI coach</span></div><h2>Feedback is a practice, not a performance.</h2><p>Make your next check-in more useful by naming the moment, the impact, and the next move.</p><div className="insight-example"><span>Try saying</span><strong>“When you brought the project plan forward, the whole team moved with more confidence.”</strong></div><button className="outline-light-button" onClick={() => onReview(pending[0]?.id ?? employees[0].id)}>Write a review <ArrowRight size={15} /></button></section></div>
    <section className="panel recent-panel"><div className="panel-header"><div><p className="eyebrow">Latest activity</p><h2>Recent check-ins</h2></div><button className="text-button" onClick={onViewReviews}>See all reviews <ArrowRight size={15} /></button></div>{latestReviews.length ? <div className="activity-list">{latestReviews.map((review) => { const employee = employees.find((person) => person.id === review.employee_id); return employee ? <div className="activity-row" key={review.id}><Avatar employee={employee} /><div className="activity-copy"><strong>{employee.full_name}</strong><span>{monthLabel(review.review_month)} · {review.comment}</span></div><div className="activity-score"><Star size={14} fill="currentColor" /><strong>{averageScore(review).toFixed(1)}</strong></div></div> : null; })}</div> : <EmptyState title="No reviews yet" message="Start the first check-in for your team." />}</section>
  </>;
}

function ManagerReviews({ employees, reviews, currentMonth, onReview }: { employees: Employee[]; reviews: Review[]; currentMonth: string; onReview: (id: string) => void }) {
  return <><div className="page-intro compact-intro"><div><p className="eyebrow">March 2026 cycle</p><h1>Monthly reviews</h1><p className="page-subtitle">Keep every conversation focused and forward-looking.</p></div><button className="primary-button" onClick={() => onReview(employees[0]?.id ?? '')}><Plus size={17} /> New review</button></div><section className="review-table-panel panel"><div className="review-table-head"><span>Team member</span><span>Last review</span><span>Average</span><span>Status</span><span /></div>{employees.map((employee) => { const employeeReviews = reviews.filter((review) => review.employee_id === employee.id).sort((a, b) => b.review_month.localeCompare(a.review_month)); const latest = employeeReviews[0]; const current = employeeReviews.find((review) => review.review_month.slice(0, 7) === currentMonth); return <div className="review-table-row" key={employee.id}><div className="table-person"><Avatar employee={employee} /><span><strong>{employee.full_name}</strong><small>{employee.role_title}</small></span></div><span className="table-date">{latest ? monthLabel(latest.review_month) : 'No reviews yet'}</span><span className="table-average">{latest ? <><Star size={14} fill="currentColor" /> {averageScore(latest).toFixed(1)}</> : '—'}</span><span className={current ? 'review-status complete' : 'review-status pending'}>{current ? <><Check size={13} /> Complete</> : <><Clock3 size={13} /> Pending</>}</span><button className="table-action" onClick={() => onReview(employee.id)}>{current ? 'View / edit' : 'Start review'} <ArrowRight size={14} /></button></div>})}</section></>;
}

function TeamDirectory({ employees, reviews, onReview }: { employees: Employee[]; reviews: Review[]; onReview: (id: string) => void }) {
  return <><div className="page-intro compact-intro"><div><p className="eyebrow">Your people</p><h1>Team directory</h1><p className="page-subtitle">A quick view of the people behind the work.</p></div><span className="directory-count"><Users size={16} /> {employees.length} people</span></div><div className="directory-grid">{employees.map((employee) => { const personReviews = reviews.filter((review) => review.employee_id === employee.id); const latest = personReviews.sort((a, b) => b.review_month.localeCompare(a.review_month))[0]; return <article className="person-card panel" key={employee.id}><div className="person-card-top"><Avatar employee={employee} large /><span className="person-menu">•••</span></div><h2>{employee.full_name}</h2><p>{employee.role_title}</p><span className="department-pill">{employee.department}</span><div className="person-card-footer"><span>{latest ? `${personReviews.length} check-ins` : 'No check-ins yet'}</span><button onClick={() => onReview(employee.id)}>Review <ArrowRight size={14} /></button></div></article>})}</div></>;
}

function ReviewDrawer({ employee, reviews, onClose, onSaved }: { employee: Employee; reviews: Review[]; onClose: () => void; onSaved: (review: Review) => void }) {
  const currentMonth = demoReviewMonth;
  const existingReview = reviews.find((review) => review.employee_id === employee.id && review.review_month.slice(0, 7) === currentMonth);
  const [scores, setScores] = useState<Scores>(existingReview ? { outputQuality: existingReview.output_quality, attendance: existingReview.attendance, teamwork: existingReview.teamwork } : initialScores);
  const [comment, setComment] = useState(existingReview?.comment ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [isCoaching, setIsCoaching] = useState(false);
  const [coachMessage, setCoachMessage] = useState('');
  const overall = (scores.outputQuality + scores.attendance + scores.teamwork) / 3;

  const updateScore = (key: ScoreKey, value: number) => setScores((previous) => ({ ...previous, [key]: value }));

  const getCoaching = async () => {
    setIsCoaching(true);
    setCoachMessage('');
    try {
      const { data, error } = await supabase.functions.invoke('crystal-coach', { body: { task: 'feedback', employeeName: employee.full_name, scores, comment } });
      if (error || !data?.suggestion) throw new Error('Coach unavailable');
      setComment(data.suggestion);
      setCoachMessage(data.mode === 'ai' ? 'Polished with AI coach' : 'Suggested starting point');
    } catch {
      setComment(comment.trim() || `Your work this month made a visible difference. Keep building on that momentum by sharing one early idea with the team next month.`);
      setCoachMessage('Suggested starting point');
    } finally {
      setIsCoaching(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!comment.trim()) return;
    setIsSaving(true);
    const payload = { employee_id: employee.id, review_month: `${currentMonth}-01`, output_quality: scores.outputQuality, attendance: scores.attendance, teamwork: scores.teamwork, comment: comment.trim(), manager_name: 'Morgan Lee' };
    const query = existingReview ? supabase.from('monthly_reviews').update(payload).eq('id', existingReview.id).select().maybeSingle() : supabase.from('monthly_reviews').insert(payload).select().maybeSingle();
    const { data, error } = await query;
    if (!error && data) onSaved(data as Review);
    else if (error) setIsSaving(false);
  };

  return <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><aside className="review-drawer"><div className="drawer-header"><div><p className="eyebrow">{existingReview ? 'Edit check-in' : 'New check-in'}</p><h2>{employee.full_name}</h2><p>{employee.role_title} · March 2026</p></div><button className="close-button" onClick={onClose}><X size={19} /></button></div><form className="review-form" onSubmit={handleSubmit}><div className="score-overview"><span>Overall pulse</span><strong>{overall.toFixed(1)}<small>/5</small></strong><div className="score-dots">{[1, 2, 3, 4, 5].map((value) => <i className={value <= Math.round(overall) ? 'filled' : ''} key={value} />)}</div></div><div className="score-fields"><span className="form-label">Rate this month</span>{(Object.keys(scoreLabels) as ScoreKey[]).map((key) => <ScoreField key={key} label={scoreLabels[key]} value={scores[key]} onChange={(value) => updateScore(key, value)} />)}</div><div className="form-divider" /><div className="comment-heading"><label className="form-label" htmlFor="review-comment">Manager feedback</label><button type="button" className="ai-action" onClick={getCoaching} disabled={isCoaching}><Sparkles size={14} /> {isCoaching ? 'Thinking…' : 'Help me write'}</button></div><textarea id="review-comment" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="What stood out this month? Name a specific moment, its impact, and a next step." rows={6} required /><div className="textarea-meta"><span>{comment.length}/500</span>{coachMessage && <span className="coach-status"><Check size={13} /> {coachMessage}</span>}</div><div className="drawer-tip"><MessageSquareText size={16} /><span>Specific feedback helps people repeat what works.</span></div><div className="drawer-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={isSaving || !comment.trim()}>{isSaving ? 'Saving…' : existingReview ? 'Save changes' : 'Submit review'} <ArrowRight size={16} /></button></div></form></aside></div>;
}

function ScoreField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <div className="score-field"><span>{label}</span><div className="score-options">{[1, 2, 3, 4, 5].map((score) => <button type="button" className={score === value ? 'selected' : ''} onClick={() => onChange(score)} key={score}>{score}</button>)}</div></div>;
}

function EmployeeShell({ employee, reviews, onLogout }: { employee: Employee; reviews: Review[]; onLogout: () => void }) {
  const [aiSummary, setAiSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const employeeReviews = reviews.filter((review) => review.employee_id === employee.id).sort((a, b) => b.review_month.localeCompare(a.review_month));
  const latestReview = employeeReviews[0];
  const average = latestReview ? averageScore(latestReview) : 0;
  const previousAverage = employeeReviews[1] ? averageScore(employeeReviews[1]) : average;
  const trend = average - previousAverage;

  const summarizeTrend = async () => {
    setIsSummarizing(true);
    try {
      const { data, error } = await supabase.functions.invoke('crystal-coach', { body: { task: 'summary', employeeName: employee.full_name, reviews: employeeReviews.slice(0, 3).reverse().map((review) => ({ month: monthLabel(review.review_month), average: Number(averageScore(review).toFixed(1)), comment: review.comment })) } });
      if (error || !data?.suggestion) throw new Error('Summary unavailable');
      setAiSummary(data.suggestion);
    } catch {
      setAiSummary(`${employee.full_name} is building a steady rhythm. Your strongest recent signal is teamwork, and the next opportunity is turning your thoughtful research into clear roadmap decisions.`);
    } finally {
      setIsSummarizing(false);
    }
  };

  return <div className="employee-shell"><header className="employee-topbar"><div className="brand-lockup"><span className="brand-mark"><Sparkles size={17} /></span><span>crystal people</span></div><div className="employee-top-actions"><span className="employee-view-label">Employee view</span><button className="top-avatar avatar-teal">{initials(employee.full_name)}</button><button className="logout-button" onClick={onLogout}><LogOut size={16} /> Sign out</button></div></header><main className="employee-content"><div className="employee-greeting"><div><p className="eyebrow">Your performance space</p><h1>Hi {employee.full_name.split(' ')[0]}<span className="text-teal">.</span></h1><p>Here’s your progress, one month at a time.</p></div><div className="last-updated"><Clock3 size={15} /> Last updated March 16, 2026</div></div>{latestReview ? <section className="employee-hero-grid"><div className="employee-score-card"><div className="hero-card-header"><span className="eyebrow light-eyebrow">Latest check-in</span><span className="hero-month">{monthLabel(latestReview.review_month)}</span></div><div className="hero-score"><strong>{average.toFixed(1)}</strong><span>/ 5.0<br />overall</span></div><div className="hero-trend"><span className={trend >= 0 ? 'trend-up' : 'trend-down'}><TrendingUp size={15} /> {trend >= 0 ? '+' : ''}{trend.toFixed(1)} from last month</span><span>Keep the momentum going</span></div><div className="hero-orb orb-one" /><div className="hero-orb orb-two" /></div><div className="dimension-card panel"><div className="panel-header"><div><p className="eyebrow">The detail</p><h2>Your scorecard</h2></div><Award className="panel-header-icon" size={21} /></div><div className="dimension-list"><DimensionRow label="Output quality" score={latestReview.output_quality} tone="teal" /><DimensionRow label="Attendance" score={latestReview.attendance} tone="blue" /><DimensionRow label="Teamwork" score={latestReview.teamwork} tone="amber" /></div></div></section> : <EmptyState title="Your first check-in is on its way" message="Once your manager submits a review, your scorecard and feedback will appear here." />}{latestReview && <section className="employee-ai-card"><div className="ai-card-icon"><Sparkles size={18} /></div><div className="ai-card-copy"><p className="ai-label">AI reflection</p><h2>See the story behind your scores.</h2><p>{aiSummary || 'Turn your recent check-ins into a simple, useful reflection you can carry into your next conversation.'}</p></div><button className="outline-button" onClick={summarizeTrend} disabled={isSummarizing}>{isSummarizing ? 'Reading your trend…' : aiSummary ? 'Refresh reflection' : 'Summarize my trend'} <ArrowRight size={15} /></button></section>}<section className="timeline-section"><div className="section-heading"><div><p className="eyebrow">Your journey</p><h2>Check-in history</h2></div><span className="history-count">{employeeReviews.length} {employeeReviews.length === 1 ? 'check-in' : 'check-ins'}</span></div>{employeeReviews.length ? <div className="timeline">{employeeReviews.map((review, index) => <TimelineReview review={review} key={review.id} isLatest={index === 0} />)}</div> : <div className="empty-timeline"><FileText size={21} /><p>Your history will appear here after your first review.</p></div>}</section></main></div>;
}

function TimelineReview({ review, isLatest }: { review: Review; isLatest: boolean }) {
  const average = averageScore(review);
  return <article className="timeline-item"><div className="timeline-marker"><span>{shortMonth(review.review_month)}</span><i /></div><div className="timeline-card panel"><div className="timeline-card-header"><div><span className="timeline-month">{monthLabel(review.review_month)}</span>{isLatest && <span className="current-badge">Latest</span>}</div><div className="timeline-average"><Star size={14} fill="currentColor" /><strong>{average.toFixed(1)}</strong><span>overall</span></div></div><div className="timeline-scores"><span>Output <strong>{review.output_quality}/5</strong></span><span>Attendance <strong>{review.attendance}/5</strong></span><span>Teamwork <strong>{review.teamwork}/5</strong></span></div><div className="feedback-quote"><Quote size={16} /><p>{review.comment}</p></div><div className="review-byline"><span className="avatar avatar-navy tiny-avatar">ML</span><span>Feedback from <strong>{review.manager_name}</strong></span></div></div></article>;
}

function DimensionRow({ label, score, tone }: { label: string; score: number; tone: string }) {
  return <div className="dimension-row"><span>{label}</span><div className="dimension-track"><i className={`fill-${tone}`} style={{ width: `${(score / 5) * 100}%` }} /></div><strong>{score}<small>/5</small></strong></div>;
}

function MetricCard({ icon, label, value, note, tone }: { icon: React.ReactNode; label: string; value: string; note: string; tone: string }) {
  return <div className="metric-card panel"><span className={`metric-icon metric-${tone}`}>{icon}</span><div><span className="metric-label">{label}</span><strong>{value}</strong><small>{note}</small></div></div>;
}

function Avatar({ employee, large = false }: { employee: Employee; large?: boolean }) {
  return <span className={`avatar avatar-${employee.avatar_color} ${large ? 'large-avatar' : ''}`}>{initials(employee.full_name)}</span>;
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return <div className="empty-state panel"><span className="empty-icon"><FileText size={20} /></span><h3>{title}</h3><p>{message}</p></div>;
}

export default App;
