import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Account, Ticket, api } from '@/services/portalApi';
import { VoiceRecorder } from '@/components/common/VoiceRecorder';
import { INDUSTRY_DASHBOARD_DATA } from '@/data/industryDashboardData';
import { ContactForm } from '@/components/contact/ContactForm';
import { Field, PortalForm } from './PortalForms';

interface Row<T> { id: string; data: T; status: string; createdAt: string }
interface Catalog { kind: string; name: string; description: string; locations: string; contactInfo: string; charges: string; active: boolean }
interface Vendor { vendorName: string; category: string; contactPerson: string; email: string; phone: string; location: string }
interface Enquiry { name: string; company: string; email: string; mobile: string; location: string; enquiryType: string; message: string }
interface Feedback { customerName: string; companyName: string; category: string; feedback: {rating: number; title: string; feedback: string} }
interface Machine { name: string; model: string; serialNo: string; category: string }
interface Maintenance { machineId: string; task: string; dueDate: string }
interface Notice { id: string; text: string; createdAt: string; read: boolean }
interface Delivery { id: string; recipient: string; text: string; status: string; attempts: number }
const box = 'space-y-4 rounded-xl border border-slate-200 bg-white p-5';
const item = 'space-y-2 border-t border-slate-200 py-3';
const selectStyle = 'block w-full border rounded p-2';

function List<T>({path, children}: {path:string; children:(rows:T[],refresh:()=>void)=>React.ReactNode}) {
  const [rows,setRows] = useState<T[]>();
  const [error,setError] = useState('');
  const [revision,setRevision] = useState(0);
  function refresh() { setRevision(v=>v+1); setError(''); }
  useEffect(()=>{
    let active=true;
    api<T[]>(path).then(v=>{if(active)setRows(v);}).catch(e=>{if(active)setError(e.message);});
    return ()=>{active=false;};
  },[path,revision]);
  if(error) return <p role="alert">{error} <button onClick={refresh}>Retry</button></p>;
  return rows ? <>{children(rows,refresh)}</> : <p role="status">Loading…</p>;
}

function Action({path,action,refresh,body,method='PUT'}:{path:string;action:string;refresh:()=>void;body?:object;method?:string}) {
  return <PortalForm action={action} submit={async()=>{await api(path,method,body);refresh();}}/>;
}

function CatalogEditor({row,refresh}:{row?:Row<Catalog>;refresh:()=>void}) {
  const d=row?.data;
  return <PortalForm action={row?'Save changes':'Add entry'} resetAfter={!row} submit={async v=>{
    await api('/admin/catalog'+(row?'/'+row.id:''),row?'PUT':'POST',{...v,active:v.active==='true'});refresh();
  }}>
    <label>Entry type<select className={selectStyle} name="kind" defaultValue={d?.kind}><option value="service">Service</option><option value="industry">Industry</option></select></label>
    <Field name="name" label="Name" initial={d?.name} max={160}/><Field name="description" label="Description" initial={d?.description} max={3000}/>
    <Field name="locations" label="Locations" initial={d?.locations} required={false} max={500}/><Field name="contactInfo" label="Contact information" initial={d?.contactInfo} required={false} max={240}/>
    <Field name="charges" label="Charges or SLA" initial={d?.charges} required={false} max={160}/>
    <label>Visibility<select className={selectStyle} name="active" defaultValue={String(d?.active??true)}><option value="true">Published</option><option value="false">Hidden</option></select></label>
  </PortalForm>;
}

export function AdminOperations() {
  return <div className="space-y-3">
    <details className={box}><summary>Accounts and field engineers</summary><List<Account> path="/admin/accounts">{(rows,refresh)=><>
      {rows.map(a=><p key={a.email}>{a.name} · {a.email} · {a.role}</p>)}
      <PortalForm action="Create engineer account" resetAfter submit={async v=>{await api('/admin/engineers','POST',v);refresh();}}>
        <Field name="name" label="Engineer name"/><Field name="email" label="Engineer work email" type="email"/>
        <p>The engineer can use password recovery to set their password.</p>
      </PortalForm></>}</List></details>
    <details className={box}><summary>Manage services and industries</summary><List<Row<Catalog>> path="/admin/catalog">{(rows,refresh)=><>
      <details><summary>Add catalogue entry</summary><CatalogEditor refresh={refresh}/></details>
      {rows.map(r=><details key={r.id} className={item}><summary>{r.data.name} · {r.data.active?'Published':'Hidden'}</summary><CatalogEditor row={r} refresh={refresh}/></details>)}</>}</List></details>
    <details className={box}><summary>Vendor applications</summary><List<Row<Vendor>> path="/admin/vendors">{(rows,refresh)=><>
      {!rows.length && 'No applications.'}{rows.map(r=><article className={item} key={r.id}><h3>{r.data.vendorName} · {r.status}</h3>
      <p>{[r.data.category,r.data.contactPerson,r.data.email,r.data.phone,r.data.location].join(' · ')}</p>
      <Decisions path={'/admin/vendors/'+r.id} refresh={refresh}/></article>)}</>}</List></details>
    <details className={box}><summary>Moderate reviews</summary><List<Row<Feedback>> path="/admin/reviews">{(rows,refresh)=><>
      {!rows.length && 'No reviews.'}{rows.map(r=><article className={item} key={r.id}><h3>{r.data.feedback.title} · {r.status}</h3>
      <p>{r.data.customerName} · {r.data.feedback.rating}/5 · {r.data.feedback.feedback}</p><Decisions path={'/admin/reviews/'+r.id} refresh={refresh}/></article>)}</>}</List></details>
    <details className={box}><summary>Contact enquiries</summary><List<Row<Enquiry>> path="/admin/enquiries">{(rows,refresh)=><>
      {!rows.length && 'No enquiries.'}{rows.map(r=><article key={r.id} className={item}><h3>{r.data.enquiryType} · {r.status}</h3><p>{r.data.name} · {r.data.company} · {r.data.location}</p>
      <p>{r.data.email} · {r.data.mobile}</p><p>{r.data.message}</p>{r.status==='Open' && <Action path={'/admin/enquiries/'+r.id+'/close'} action="Close enquiry" refresh={refresh}/>}</article>)}</>}</List></details>
    <details className={box}><summary>Email deliveries</summary><List<Delivery> path="/admin/outbox">{(rows,refresh)=><>
      <button onClick={refresh}>Refresh deliveries</button>{rows.map(r=><article key={r.id} className={item}>{r.recipient} · {r.text} · {r.status} ({r.attempts})
      {r.status==='Failed' && <Action path={'/admin/outbox/'+r.id+'/retry'} action="Retry delivery" method="POST" refresh={refresh}/>}</article>)}</>}</List></details>
  </div>;
}
function Decisions({path,refresh}:{path:string;refresh:()=>void}) {
  return <div className="flex gap-2">{['Approved','Rejected'].map(status=><Action key={status} path={path} action={status==='Approved'?'Approve':'Reject'} body={{status}} refresh={refresh}/>)}</div>;
}

export function PublicOperations({page}:{page:string}) {
  const [notice,setNotice]=useState('');
  if(page==='contact') return <ContactForm onSubmitEnquiry={data=>api('/public/enquiries','POST',data)}/>;
  if(page==='vendors') return <section className={box}><h2>Apply as a vendor</h2>
    <PortalForm action="Submit vendor application" resetAfter submit={async v=>{await api('/public/vendors','POST',v);setNotice('Application submitted for verification.');}}>
      <Field name="vendorName" label="Vendor name"/><Field name="category" label="Supplier category"/><Field name="contactPerson" label="Contact person"/>
      <Field name="email" type="email" label="Work email"/><Field name="phone" label="Phone"/><Field name="location" label="Location"/>
    </PortalForm><p role="status">{notice}</p></section>;
  if(page==='reviews') return <section className={box}><h1>Verified service reviews</h1><p>Open a completed service request in your customer portal to submit feedback.</p><Link to="/customer/requests">My service requests</Link>
    <List<{customerName:string;category:string;title:string;feedback:string;rating:number}> path="/public/reviews">{rows=><>{!rows.length && <p>No approved reviews yet.</p>}{rows.map((r,i)=><article className={item} key={i}><strong>{r.title} · {r.rating}/5</strong><p>{r.feedback}</p><small>{r.customerName} · {r.category}</small></article>)}</>}</List></section>;
  return <section className={box}><h2>{page==='industry'?'Industry directory':'Service directory'}</h2><List<Catalog> path="/public/catalog">{rows=><>
    {rows.filter(x=>x.kind===page).length===0 && <p>No additional listings.</p>}
    {rows.filter(x=>x.kind===page).map((r,i)=><article key={i} className={item}><strong>{r.name}</strong><p>{r.description}</p><p>{[r.locations,r.charges,r.contactInfo].filter(Boolean).join(' · ')}</p></article>)}</>}</List></section>;
}

export function Equipment() {
  return <details className={box}><summary>Equipment and preventive maintenance</summary><List<Row<Machine>> path="/customer/machines">{(machines,reload)=><>
    <PortalForm action="Register machine" resetAfter submit={async v=>{await api('/customer/machines','POST',v);reload();}}>
      <Field name="name" label="Machine name"/><Field name="model" label="Model"/><Field name="serialNo" label="Serial number"/><Field name="category" label="Machine category"/>
    </PortalForm>{machines.map(m=><p key={m.id}>{m.data.name} · {m.data.model} · {m.data.serialNo}</p>)}
    {!!machines.length && <List<Row<Maintenance>> path="/customer/maintenance">{(tasks,refresh)=><>
      <PortalForm action="Schedule maintenance" resetAfter submit={async v=>{await api('/customer/maintenance','POST',v);refresh();}}>
        <label>Equipment<select className={selectStyle} name="machineId">{machines.map(m=><option key={m.id} value={m.id}>{m.data.name}</option>)}</select></label>
        <Field name="task" label="Maintenance task"/><Field name="dueDate" label="Due date" type="date"/>
      </PortalForm>{tasks.map(r=><article className={item} key={r.id}>{machines.find(m=>m.id===r.data.machineId)?.data.name} · {r.data.task} · {r.data.dueDate} · {r.status}
        {r.status==='Scheduled' && <Action path={'/customer/maintenance/'+r.id+'/complete'} action="Complete maintenance" refresh={refresh}/>}</article>)}</>}</List>}</>}</List></details>;
}

export function Notifications() {
  return <details className={box}><summary>Notifications</summary><List<Notice> path="/notifications">{(rows,refresh)=><>
    <button onClick={refresh}>Refresh notifications</button>{!rows.length && <p>No request updates.</p>}{rows.map(r=><article className={item} key={r.id}>{r.text} · {new Date(r.createdAt).toLocaleString()}
    {!r.read && <Action path={'/notifications/'+r.id+'/read'} action="Mark read" refresh={refresh}/>}</article>)}</>}</List></details>;
}

export function TicketExtras({ticket,role}:{ticket:Ticket;role:Account['role']}) {
  const [message,setMessage]=useState('');
  const [file,setFile]=useState<File>();
  const [audio,setAudio]=useState<string|null>(null);
  const path='/complaints/'+ticket.id+'/files';
  return <>
    <List<{id:string;name:string;size:number}> path={path}>{(files,refresh)=><>
      {files.map(f=><p key={f.id}><a className="underline" href={'/api'+path+'/'+f.id} download>{f.name}</a> ({Math.ceil(f.size/1024)} KiB)</p>)}
      {role!=='admin' && <PortalForm action="Upload attachment" resetAfter submit={async()=>{
        if(!file || file.size>5*1024*1024)throw new Error('Choose a file up to 5 MiB.');
        const body=new FormData(); body.append('file',file);await api(path,'POST',body);setFile(undefined);refresh();
      }}><label>Photo, document or voice recording<input className="block" type="file" required onChange={e=>setFile(e.target.files?.[0])}/></label></PortalForm>}
      {role!=='admin' && <details><summary>Record a voice note</summary>
        <VoiceRecorder audioUrl={audio} onAudioChange={setAudio}/>
        {audio && <PortalForm action="Attach recording" submit={async()=>{
          const blob=await (await fetch(audio)).blob();
          const data=new FormData();data.append('file',blob,'voice-note.'+(blob.type.includes('ogg')?'ogg':blob.type.includes('mp4')?'m4a':'webm'));
          await api(path,'POST',data);setAudio(null);refresh();
        }}/>}</details>}</>}</List>
    {ticket.report && role==='user' && <details><summary>Review this service</summary><PortalForm action="Send review" submit={async v=>{
      await api('/customer/reviews','POST',{...v,complaintId:ticket.id,rating:Number(v.rating)});setMessage('Review submitted for moderation.');}}>
      <label>Rating<select className={selectStyle} name="rating">{[5,4,3,2,1].map(n=><option key={n}>{n}</option>)}</select></label>
      <Field name="title" label="Review title"/><Field name="feedback" label="Your feedback" type="textarea" max={3000}/>
    </PortalForm><p role="status">{message}</p></details>}
  </>;
}

export function Recovery() {
  const [message,setMessage]=useState('');
  return <details><summary>Forgot password?</summary>
    <PortalForm action="Email recovery code" submit={async v=>{await api('/recovery','POST',v);setMessage('Check the inbox for the registered account.');}}>
      <Field name="email" label="Recovery email" type="email"/></PortalForm>
    <PortalForm action="Reset password" submit={async v=>{await api('/recovery/reset','POST',v);setMessage('Password changed. Sign in using the new password.');}}>
      <Field name="email" label="Account email" type="email"/><Field name="code" label="Recovery code"/><Field name="password" label="New password" type="password" min={12} max={64}/>
    </PortalForm><p role="status">{message}</p></details>;
}

export function FaultDirectory() {
  const [industry,setIndustry]=useState<keyof typeof INDUSTRY_DASHBOARD_DATA>('Rice Mills');
  const [query,setQuery]=useState('');
  const faults=INDUSTRY_DASHBOARD_DATA[industry].commonFaults.filter(f=>(f.symptom+' '+f.machineName).toLowerCase().includes(query.toLowerCase()));
  return <details className={box}><summary>Machine fault guide</summary>
    <label>Industry<select className={selectStyle} value={industry} onChange={e=>setIndustry(e.target.value as typeof industry)}>
      {Object.keys(INDUSTRY_DASHBOARD_DATA).map(k=><option key={k}>{k}</option>)}</select></label>
    <label>Search symptoms<input className={selectStyle} value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {faults.map(f=><article key={f.symptom} className={item}><strong>{f.machineName} · {f.symptom}</strong><p>{f.recommendedVpeAction}</p></article>)}
    {!faults.length && <p>No matching guide. Submit a service request for assessment.</p>}<Link to="/customer/service-request">Request service</Link>
  </details>;
}
export function ServiceAnalytics({tickets}:{tickets:Ticket[]}) {
  const reports=tickets.flatMap(t=>t.report?[t.report]:[]);
  const metrics = [
    {key:'downtimeHours',name:'Recorded downtime',unit:'h'},
    {key:'labourHours',name:'Recorded labour',unit:'h'},
    {key:'serviceChargeInr',name:'Reported charges',unit:'INR'},
  ] as const;
  return <details className={box}><summary>Service analytics</summary><p>{reports.length} service reports</p>
    {metrics.map(m=>{
      const values=reports.map(r=>r[m.key]).filter((n): n is number => typeof n==='number');
      return <p key={m.key}>{m.name} · {values.length?values.reduce((sum,n)=>sum+n,0).toLocaleString()+' '+m.unit:'No measurements'} ({values.length} reports)</p>;
    })}</details>;
}

export function DownloadReport({ticket}:{ticket:Ticket}) {
  function download() {
    const r=ticket.report;
    if(!r)return;
    const lines=[
      'Venkata Prasanna Enterprises — Service report',ticket.token,ticket.title,
      'Customer: '+ticket.userName,'Location: '+ticket.location,'Engineer: '+ticket.assignedEngineer,
      'Visit: '+r.visitDate,'Findings: '+r.inspectionFindings,'Work performed: '+r.workPerformed,
      'Completion: '+r.completionStatus,'Tools and materials: '+(r.toolsAndMaterials||'—'),
      'Remarks: '+(r.engineerRemarks||'—'),'Downtime hours: '+(r.downtimeHours??'—'),
      'Labour hours: '+(r.labourHours??'—'),'Service charge (INR): '+(r.serviceChargeInr??'—')
    ];
    const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=ticket.token+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <button className="underline" onClick={download}>Download service report</button>;
}
