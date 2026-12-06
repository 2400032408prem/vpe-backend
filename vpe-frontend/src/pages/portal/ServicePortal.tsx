import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Account, api, ApiError, dashboard, Ticket } from '@/services/portalApi';

import { Field, PortalForm, inputStyle, buttonStyle } from './PortalForms';
import { AdminOperations, Equipment, FaultDirectory, Notifications, Recovery, TicketExtras, ServiceAnalytics, DownloadReport } from './Operations';

const panel = 'space-y-4 rounded-xl border border-slate-200 bg-white p-6';
type Values = Record<string, string>;

function Auth({ register }: { register: boolean }) {
  const navigate = useNavigate();
  const [notice, setNotice] = useState('');
  async function submit(values: Values) {
    if (register) {
      await api('/accounts', 'POST', values);
      setNotice('Account created. You can now sign in.');
    }
    await api('/login', 'POST', new URLSearchParams({username: values.email, password: values.password}));
    const profile = await api<Account>('/me');
    navigate(dashboard(profile.role), {replace: true});
  }
  return <section className={panel + ' mx-auto max-w-lg'}>
    <h1 className="text-2xl font-bold">{register ? 'Create a customer account' : 'Portal sign in'}</h1>
    {notice && <p role="status">{notice}</p>}
    <PortalForm action={register ? 'Create account' : 'Sign in'} submit={submit}>
      {register && <><Field name="name" label="Contact name" max={120}/><Field name="company" label="Company" max={160} required={false}/></>}
      <Field name="email" label="Email" type="email" max={254}/>
      <Field name="password" label={register ? 'Password (12–64 characters)' : 'Password'} type="password" min={register ? 12 : undefined} max={64}/>
    </PortalForm>
    {!register && <Recovery/>}
    <Link className="underline" to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Register a customer account'}</Link>
  </section>;
}

function TicketCard({ ticket, role, changed }: { ticket: Ticket; role: Account['role']; changed: (ticket: Ticket) => void }) {
  async function update(operation: string, values: Values) {
    changed(await api<Ticket>('/complaints/' + ticket.id + '/' + operation, 'PUT', values));
  }
  const [open,setOpen]=useState(false);
  const status = ticket.status;
  const next = role === 'admin' && status === 'Submitted' ? 'Under Review'
    : role === 'engineer' && status === 'Scheduled' ? 'In Progress'
    : role === 'admin' && status === 'Completed' ? 'Resolved' : null;
  return <details className={panel} onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary className="cursor-pointer"><strong>{ticket.title}</strong> · {status}<small className="block break-all text-slate-600">{ticket.token}</small></summary>
    <p>{ticket.description}</p><p>{ticket.category} · {ticket.location} · {ticket.userName}</p>
    {ticket.assignedEngineer && <p>Assigned to {ticket.assignedEngineer} for {ticket.scheduledDate}</p>}
    {ticket.report && <p>{ticket.report.inspectionFindings} · {ticket.report.workPerformed} · {ticket.report.completionStatus}</p>}
    {ticket.report && <DownloadReport ticket={ticket}/>}
    {open && <TicketExtras ticket={ticket} role={role}/>}
    <ol className="list-inside list-disc">{ticket.remarksHistory.map((e, i) =>
      <li key={i}>{new Date(e.timestamp).toLocaleString()} · {e.status} {e.remark}</li>)}</ol>
    {next && <PortalForm key={next} action={'Mark ' + next} submit={v => update('status', {...v, status: next})}>
      <Field name="remark" label="Status remark" max={1000}/></PortalForm>}
    {role === 'admin' && ['Submitted','Under Review','Scheduled'].includes(status) &&
      <PortalForm action="Schedule engineer" submit={v => update('schedule', v)}>
        <Field name="assignedEngineer" label="Engineer email" type="email"/>
        <Field name="scheduledDate" label="Scheduled date" type="date"/>
      </PortalForm>}
    {role === 'engineer' && status === 'In Progress' &&
      <PortalForm action="Complete service report" submit={v => update('report', v)}>
        <Field name="visitDate" label="Visit date" type="date"/>
        <Field name="inspectionFindings" label="Inspection findings" type="textarea" max={5000}/>
        <Field name="workPerformed" label="Work performed" type="textarea" max={5000}/>
        <Field name="toolsAndMaterials" label="Tools and parts used" required={false} max={2000}/>
        <Field name="engineerRemarks" label="Engineer remarks" required={false} max={2000}/>
        <Field name="downtimeHours" label="Recorded downtime (hours)" type="number" required={false}/>
        <Field name="labourHours" label="Labour (hours)" type="number" required={false}/>
        <Field name="serviceChargeInr" label="Service charge (INR)" type="number" required={false}/>
        <label>Completion status<select className={inputStyle} name="completionStatus">{['Fully Operational','Requires Follow-up','Under Observation','Decommissioned'].map(s => <option key={s}>{s}</option>)}</select></label>
      </PortalForm>}
  </details>;
}

export function ServicePortal() {
  const {pathname} = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<Account | null>();
  const [tickets, setTickets] = useState<Ticket[]>();
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const authPath = pathname === '/login' || pathname === '/register';
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const current = await api<Account>('/me');
        if (!active) return;
        setUser(current);
        if (!authPath) {
          const data = await api<Ticket[]>('/complaints');
          if (active) setTickets(data);
        }
      } catch (e) {
        if (!active) return;
        if (e instanceof ApiError && e.status === 401) setUser(null);
        else setError(e instanceof Error ? e.message : 'Could not load portal.');
      }
    }
    void load();
    return () => { active = false; };
  }, [pathname, revision, authPath]);
  function refresh() { setError(''); setUser(undefined); setTickets(undefined); setRevision(v => v + 1); }
  if (error) return <div className={panel}><p role="alert">{error}</p><button className={buttonStyle} onClick={refresh}>Retry</button></div>;
  if (user === undefined) return <p role="status">Loading portal…</p>;
  if (!user) return authPath ? <Auth key={pathname} register={pathname === '/register'}/> : <Navigate to="/login" replace/>;
  const home = dashboard(user.role);
  if (authPath || pathname.split('/')[1] !== home.split('/')[1]) return <Navigate to={home} replace/>;
  async function create(values: Values) {
    await api('/complaints', 'POST', values);
    navigate('/customer/requests');
  }
  return <div className="mx-auto max-w-3xl space-y-5">
    <header className={panel}><h1 className="text-2xl font-bold">{user.role === 'admin' ? 'Dispatch console' : user.role === 'engineer' ? 'Assigned service requests' : 'Customer service portal'}</h1>
      <p>{user.name} · {user.email}</p>
      <nav className="flex flex-wrap items-center gap-4">
        <Link className="underline" to={home}>Requests</Link>
        {user.role === 'user' && <><Link className="underline" to="/customer/service-request">New service request</Link><Link className="underline" to="/customer/profile">Profile</Link></>}
        <PortalForm action="Sign out" submit={async () => {await api('/logout', 'POST'); navigate('/login', {replace:true});}}/>
      </nav>
    </header>
    {pathname===home && <>
      {tickets && <p>{tickets.length} requests · {tickets.filter(t=>['Completed','Resolved'].includes(t.status)).length} completed or resolved</p>}
      {tickets && <ServiceAnalytics tickets={tickets}/>}
      <Notifications/>{user.role==='admin' && <AdminOperations/>}{user.role==='user' && <><Equipment/><FaultDirectory/></>}
    </>}
    {pathname === '/customer/profile' ? <section className={panel}><h2>Account details</h2><p>{user.email}</p>
      <PortalForm action="Save profile" submit={async v=>{setUser(await api<Account>('/me','PUT',v));}}>
        <Field name="name" label="Contact name" initial={user.name} max={120}/><Field name="company" label="Company" initial={user.company} max={160} required={false}/>
        <Field name="phone" label="Phone" initial={user.phone} required={false} max={32}/><Field name="location" label="Location" initial={user.location} max={240} required={false}/>
      </PortalForm></section>
      : pathname === '/customer/service-request' ? <section className={panel}><h2 className="text-xl font-bold">New service request</h2>
        <PortalForm action="Submit request" submit={create}><Field name="title" label="Issue title" max={160}/><Field name="category" label="Category" max={100}/>
          <Field name="description" label="Description" type="textarea" max={5000}/><Field name="location" label="Location" max={240}/></PortalForm></section>
      : <section className="space-y-3"><button className="underline" onClick={refresh}>Refresh requests</button>
        {!tickets ? <p role="status">Loading requests…</p> : tickets.length === 0 ? <p>No service requests yet.</p> :
          tickets.map(ticket => <TicketCard key={ticket.id} ticket={ticket} role={user.role} changed={updated =>
            setTickets(prev => prev?.map(t => t.id === updated.id ? updated : t))}/>)}
      </section>}
  </div>;
}
