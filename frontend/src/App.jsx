import React, { useEffect, useState } from 'react'
import { api } from './api.js'

const STYLE = `
  :root{
    --bg:#0f172a; --panel:#111827cc; --panel-border:#1f2937; --text:#e5e7eb;
    --muted:#94a3b8; --accent:#22c55e; --accent-2:#06b6d4; --danger:#ef4444; --shadow:0 8px 24px rgba(0,0,0,.35); --radius:14px;
  }
  *{box-sizing:border-box}
  html,body,#root{height:100%}
  body{margin:0;background:radial-gradient(1200px 600px at 10% -10%, #0b1227 10%, transparent 60%),
                   radial-gradient(1000px 700px at 110% 10%, #09233a 10%, transparent 60%),
                   linear-gradient(180deg,#0a0f1d 0%, #070b15 100%);
       color:var(--text); font: 15px/1.4 system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica, Arial, sans-serif}
  .wrap{max-width: 980px; margin: 32px auto; padding: 0 20px}
  .glass{background:var(--panel); border:1px solid var(--panel-border); border-radius:var(--radius); box-shadow:var(--shadow); backdrop-filter: blur(10px)}
  header.glass{display:flex; align-items:center; justify-content:space-between; padding:16px 18px; position:relative; overflow:hidden}
  header.glass:before{content:""; position:absolute; inset:auto -10% 0 -10%; height:2px; background:linear-gradient(90deg,transparent, var(--accent), var(--accent-2),transparent); opacity:.8}
  h1{font-size:20px; margin:0}
  .badge{font-size:12px; color:var(--muted); background:#0b1222; border:1px solid #1e293b; padding:4px 8px; border-radius:999px}

  .grid-add{display:grid; grid-template-columns:1.4fr 2fr auto; gap:10px; padding:12px; margin:16px 0}
  .input, .select, .textarea{width:100%; color:var(--text); background:#0b1222; border:1px solid #1e293b; border-radius:10px; padding:10px 12px; outline:none; transition:.2s}
  .input:focus, .select:focus, .textarea:focus{border-color:var(--accent); box-shadow:0 0 0 3px #22c55e33}
  .textarea{min-height:70px; resize:vertical}

  .btn{appearance:none; border:none; border-radius:10px; padding:10px 14px; cursor:pointer; transition:transform .05s ease, box-shadow .2s}
  .btn:active{transform: translateY(1px)}
  .btn-primary{background:linear-gradient(180deg,#22c55e,#16a34a); color:#04140b; font-weight:700}
  .btn-ghost{background:#0b1222; color:var(--text); border:1px solid #1e293b}
  .btn-danger{background:linear-gradient(180deg,#ef4444,#dc2626); color:#2c0b0b}
  .btn + .btn{margin-left:8px}

  .list{display:flex; flex-direction:column; gap:14px}
  .card{padding:14px}
  .title{display:flex; align-items:flex-start; justify-content:space-between; gap:12px}
  .title h3{margin:4px 0; font-size:16px}
  .chip{font-size:12px; font-weight:700; padding:2px 8px; border-radius:999px; background:#0b1222; border:1px solid #1e293b}
  .chip.open{color:#a7f3d0; border-color:#065f46}
  .chip.in_progress{color:#fde68a; border-color:#7c2d12}
  .chip.done{color:#bae6fd; border-color:#1e40af}

  .row{display:grid; grid-template-columns:140px 1fr auto auto; gap:8px; align-items:center}
  .muted{color:var(--muted)}
  .hr{height:1px; background:#0f1a2a; border:none; margin:10px 0}
`

function StyleTag(){ return <style>{STYLE}</style> }

function uid(){ return Math.random().toString(36).slice(2,9) }

function CommentRow({ c, onEdit, onDelete }){
  const [edit, setEdit] = useState(false)
  const [author, setAuthor] = useState(c.author)
  const [body, setBody] = useState(c.body)
  return (
    <div className="row" style={{ margin:'6px 0' }}>
      {edit ? (<>
        <input className="input" value={author} onChange={e=>setAuthor(e.target.value)} />
        <input className="input" value={body} onChange={e=>setBody(e.target.value)} />
        <button className="btn btn-primary" onClick={()=>{ if(!author.trim()||!body.trim()) return; onEdit({ author, body }); setEdit(false) }}>Save</button>
        <button className="btn btn-ghost" onClick={()=>{ setAuthor(c.author); setBody(c.body); setEdit(false) }}>Cancel</button>
      </>) : (<>
        <b style={{ overflow:'hidden', textOverflow:'ellipsis' }}>{c.author}</b>
        <span>{c.body}</span>
        <button className="btn btn-ghost" onClick={()=>setEdit(true)}>Edit</button>
        <button className="btn btn-danger" onClick={onDelete}>Delete</button>
      </>)}
    </div>
  )
}

function CommentList({ taskId }){
  const [items, setItems] = useState([])
  const [author, setAuthor] = useState('uttam')
  const [body, setBody] = useState('')

  const refresh = async ()=> setItems(await api(`/api/tasks/${taskId}/comments`))
  useEffect(()=>{ refresh() }, [taskId])

  const add = async ()=>{
    if(!body.trim()) return
    await api(`/api/tasks/${taskId}/comments`, { method:'POST', body: JSON.stringify({ author, body }) })
    setBody('')
    await refresh()
  }
  const edit = async (id, payload)=>{ await api(`/api/comments/${id}`, { method:'PUT', body: JSON.stringify(payload) }); await refresh() }
  const remove = async (id)=>{ await api(`/api/comments/${id}`, { method:'DELETE' }); await refresh() }

  return (
    <div style={{ marginTop: 10 }}>
      <h4 style={{ margin: '8px 0' }}>Comments</h4>
      {items.length === 0 && <div className="muted">No comments yet.</div>}
      {items.map(c => (
        <CommentRow key={c.id} c={c} onEdit={(payload)=>edit(c.id, payload)} onDelete={()=>remove(c.id)} />
      ))}
      <div style={{ display:'grid', gridTemplateColumns:'140px 1fr auto', gap:8, marginTop:8 }}>
        <input className="input" value={author} onChange={e=>setAuthor(e.target.value)} placeholder="your name" />
        <input className="input" value={body} onChange={e=>setBody(e.target.value)} placeholder="add a comment" />
        <button className="btn btn-primary" onClick={add}>Post</button>
      </div>
    </div>
  )
}

function TaskCard({ t, onChanged }){
  const [edit, setEdit] = useState(false)
  const [title, setTitle] = useState(t.title)
  const [status, setStatus] = useState(t.status)
  const [description, setDescription] = useState(t.description)

  const save = async ()=>{
    if(!title.trim()) return
    await api(`/api/tasks/${t.id}`, { method:'PUT', body: JSON.stringify({ title, status, description }) })
    setEdit(false)
    onChanged()
  }
  const del = async ()=>{ await api(`/api/tasks/${t.id}`, { method:'DELETE' }); onChanged() }

  return (
    <div className="glass card">
      {edit ? (
        <div style={{ display:'grid', gap:10, gridTemplateColumns:'1fr 180px auto auto' }}>
          <input className="input" value={title} onChange={e=>setTitle(e.target.value)} />
          <select className="select" value={status} onChange={e=>setStatus(e.target.value)}>
            <option value="open">open</option>
            <option value="in_progress">in_progress</option>
            <option value="done">done</option>
          </select>
          <button className="btn btn-primary" onClick={save}>Save</button>
          <button className="btn btn-ghost" onClick={()=>{ setTitle(t.title); setStatus(t.status); setDescription(t.description); setEdit(false) }}>Cancel</button>
          <textarea className="textarea" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" style={{ gridColumn:'1 / span 4' }} />
        </div>
      ) : (
        <div className="title">
          <div>
            <h3>{t.title} <span className={`chip ${t.status}`}>{t.status}</span></h3>
            {t.description && <div className="muted" style={{ marginTop:4 }}>{t.description}</div>}
          </div>
          <div>
            <button className="btn btn-ghost" onClick={()=>setEdit(true)}>Edit</button>
            <button className="btn btn-danger" onClick={del}>Delete</button>
          </div>
        </div>
      )}
      <hr className="hr"/>
      <CommentList taskId={t.id} />
    </div>
  )
}

export default function App(){
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const refresh = async ()=> setTasks(await api('/api/tasks'))
  useEffect(()=>{ refresh() }, [])

  const create = async ()=>{
    if(!title.trim()) return
    await api('/api/tasks', { method:'POST', body: JSON.stringify({ title, description }) })
    setTitle(''); setDescription('')
    await refresh()
  }

  return (
    <>
      <style>{STYLE}</style>
      <div className="wrap">
        <header className="glass">
          <h1>Uttam Task Manager</h1>
          <span className="badge">Flask + React</span>
        </header>

        <section className="glass grid-add">
          <input className="input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Task title" />
          <input className="input" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" />
          <button className="btn btn-primary" onClick={create}>Add</button>
        </section>

        <div className="list">
          {tasks.map(t => <TaskCard key={t.id} t={t} onChanged={refresh} />)}
          {tasks.length===0 && <p className="muted">No tasks yet.</p>}
        </div>
      </div>
    </>
  )
}
