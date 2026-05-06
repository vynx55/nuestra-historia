import React, { useState, useEffect } from 'react'
import { Heart, MessageCircle, PlusSquare, Image as ImageIcon, X, Camera, Trash2, Send, LogOut, Sparkles, StickyNote, Music, CheckCircle2, Circle, Gift, User, Lock, Smartphone, Coffee } from 'lucide-react'
import { supabase } from './supabaseClient'
import confetti from 'canvas-confetti'

const USER_CREDENTIALS = { piero: "piero", analu: "analu" }
const FECHA_ANIVERSARIO = new Date('2023-09-21T00:00:00');
const IDEAS_CITAS = ["Noche de Pelis 🍿", "Cena Romántica 🍝", "Paseo por el Parque 🌳", "Ir por Helados 🍦", "Sesión de Fotos 📸", "Cocinar Juntos 👩‍🍳", "Noche de Juegos 🎮"];

function App() {
  const [currentUser, setCurrentUser] = useState(localStorage.getItem('historia_user') || null)
  const [view, setView] = useState('feed') 
  const [loginData, setLoginData] = useState({ user: '', pass: '' })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newPost, setNewPost] = useState({ image: null, caption: '' })
  const [preview, setPreview] = useState(null)
  const [posts, setPosts] = useState([])
  const [notes, setNotes] = useState([])
  const [goals, setGoals] = useState([])
  const [profiles, setProfiles] = useState({})
  const [loading, setLoading] = useState(false)
  const [commentText, setCommentText] = useState({})
  const [timeLeft, setTimeLeft] = useState({})
  const [newNote, setNewNote] = useState('')
  const [newGoal, setNewGoal] = useState('')
  const [capsuleOpen, setCapsuleOpen] = useState(false)
  
  // --- NUEVOS ESTADOS ---
  const [besos, setBesos] = useState(parseInt(localStorage.getItem('besos_cont')) || 0)

  const BUCKET_NAME = 'Fotos'

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const diff = now - FECHA_ANIVERSARIO;
      setTimeLeft({
        dias: Math.floor(diff / (1000 * 60 * 60 * 24)),
        horas: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutos: Math.floor((diff / 1000 / 60) % 60),
        segundos: Math.floor((diff / 1000) % 60)
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (currentUser) fetchAll();
  }, [currentUser])

  const fetchAll = async () => {
    try {
      const { data: pData } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
      const { data: cData } = await supabase.from('comments').select('*').order('created_at', { ascending: true });
      const { data: nData } = await supabase.from('notes').select('*').order('created_at', { ascending: false });
      const { data: gData } = await supabase.from('goals').select('*').order('created_at', { ascending: false });
      const { data: profData } = await supabase.from('profiles').select('*');

      const profMap = {};
      profData?.forEach(p => profMap[p.user_name] = p.avatar_url);
      setProfiles(profMap);

      setPosts(pData?.map(p => ({ 
        ...p, 
        comments: cData?.filter(c => c.post_id === p.id) || [] 
      })) || []);
      setNotes(nData || []);
      setGoals(gData || []);
    } catch (e) { console.error(e) }
  }

  const handleLike = async (post) => {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.8 }, colors: ['#db2777', '#f472b6', '#ffffff'] });
    await supabase.from('posts').update({ likes: (post.likes || 0) + 1 }).eq('id', post.id);
    fetchAll();
  }

  const handleComment = async (postId) => {
    if (!commentText[postId]?.trim()) return;
    await supabase.from('comments').insert([{ post_id: postId, user_name: currentUser, text: commentText[postId] }]);
    setCommentText({ ...commentText, [postId]: '' });
    fetchAll();
  }

  const handleAddGoal = async () => {
    if(!newGoal.trim()) return;
    await supabase.from('goals').insert([{ title: newGoal, user_name: currentUser }]);
    setNewGoal('');
    fetchAll();
  }

  const toggleGoal = async (goal) => {
    await supabase.from('goals').update({ completed: !goal.completed }).eq('id', goal.id);
    fetchAll();
  }

  const showRandomMemory = () => {
    if(posts.length === 0) return alert("¡Aún no hay fotos!");
    const random = posts[Math.floor(Math.random() * posts.length)];
    alert(`✨ Flashback de amor ✨\nRecuerdas cuando: ${random.caption}`);
  }

  const handleUpdateAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    const fileName = `avatars/${currentUser}-${Date.now()}`;
    await supabase.storage.from(BUCKET_NAME).upload(fileName, file);
    const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
    await supabase.from('profiles').upsert({ user_name: currentUser, avatar_url: publicUrl });
    fetchAll();
    setLoading(false);
  }

  const sendHug = () => {
    confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 }, colors: ['#ff0000', '#db2777'] });
    alert(`🫂 ¡Abrazo enviado! ${currentUser === 'Piero' ? 'Analu' : 'Piero'} acaba de recibir tu cariño.`);
  }

  const darBeso = () => {
    const nuevoBesos = besos + 1;
    setBesos(nuevoBesos);
    localStorage.setItem('besos_cont', nuevoBesos);
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 }, colors: ['#ffb7c5'] });
  }

  const ruletaCitas = () => {
    const idea = IDEAS_CITAS[Math.floor(Math.random() * IDEAS_CITAS.length)];
    alert(`✨ Idea para hoy: ${idea}`);
  }

  if (!currentUser) return (
    <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'linear-gradient(135deg, #fff5f7 0%, #ffe4e8 100%)' }}>
      <form onSubmit={(e) => {
        e.preventDefault();
        const u = loginData.user.toLowerCase().trim();
        if (USER_CREDENTIALS[u] === loginData.pass) {
          const name = u === 'piero' ? 'Piero' : 'Analu';
          setCurrentUser(name); localStorage.setItem('historia_user', name);
        } else { alert("Error ❌") }
      }} style={{ background: 'white', padding: '40px 30px', borderRadius: '30px', boxShadow: '0 20px 40px rgba(219,39,119,0.1)', width: '90%', maxWidth: '350px' }}>
        <h2 style={{ color: '#db2777', textAlign: 'center', fontWeight: '900', marginBottom: '20px' }}>Nuestra Historia ❤️</h2>
        <input type="text" placeholder="Usuario" style={{ width: '100%', padding: '15px', borderRadius: '15px', border: '1px solid #ffe4e8', marginBottom: '10px', outline: 'none' }} onChange={(e) => setLoginData({...loginData, user: e.target.value})} />
        <input type="password" placeholder="Contraseña" style={{ width: '100%', padding: '15px', borderRadius: '15px', border: '1px solid #ffe4e8', marginBottom: '20px', outline: 'none' }} onChange={(e) => setLoginData({...loginData, pass: e.target.value})} />
        <button type="submit" style={{ width: '100%', padding: '15px', borderRadius: '15px', border: 'none', background: '#db2777', color: 'white', fontWeight: 'bold' }}>Entrar</button>
      </form>
    </div>
  )

  return (
    <div style={{ backgroundColor: '#fff5f7', minHeight: '100vh', paddingBottom: '100px', fontFamily: 'system-ui' }}>
      
      {/* HEADER */}
      <header style={{ position: 'sticky', top: 0, backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #ffe4e8', padding: '10px 20px', zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
           <img src={profiles[currentUser] || `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser}`} style={{ width: '35px', height: '35px', borderRadius: '50%', border: '2px solid #db2777', objectFit: 'cover' }} />
           <Smartphone size={18} color="#f472b6" style={{cursor:'pointer'}} onClick={sendHug} />
           <Coffee size={18} color="#db2777" style={{cursor:'pointer'}} onClick={ruletaCitas} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ margin: 0, color: '#db2777', fontSize: '14px', fontWeight: '900' }}>Piero & Analu</h1>
          <div style={{ fontSize: '10px', color: '#f472b6', fontWeight: 'bold' }}>
            {timeLeft.dias}d {timeLeft.horas}h {timeLeft.minutos}m {timeLeft.segundos}s
          </div>
        </div>
        <LogOut size={20} color="#db2777" onClick={() => {localStorage.clear(); window.location.reload();}} style={{cursor:'pointer'}}/>
      </header>

      <main style={{ maxWidth: '480px', margin: '0 auto', padding: '15px' }}>
        
        {/* VISTA FEED */}
        {view === 'feed' && posts.map((post) => (
          <div key={post.id} style={{ backgroundColor: 'white', borderRadius: '24px', overflow: 'hidden', marginBottom: '25px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <div style={{ padding: '12px 15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src={profiles[post.user_name] || `https://api.dicebear.com/7.x/adventurer/svg?seed=${post.user_name}`} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
              <span style={{ fontWeight: 'bold', color: '#db2777', flex: 1 }}>{post.user_name}</span>
              {post.user_name === currentUser && <Trash2 size={16} color="#fca5a5" onClick={async () => { if(confirm("¿Borrar?")) { await supabase.from('posts').delete().eq('id', post.id); fetchAll(); } }} />}
            </div>
            <img src={post.image_url} style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover' }} onDoubleClick={() => handleLike(post)} />
            <div style={{ padding: '15px' }}>
              <div style={{ display: 'flex', gap: '15px', marginBottom: '8px' }}>
                <Heart size={26} onClick={() => handleLike(post)} color="#ef4444" fill={post.likes > 0 ? "#ef4444" : "none"} style={{ cursor: 'pointer' }} />
                <MessageCircle size={26} color="#4b5563" />
              </div>
              <p style={{ fontWeight: '800', fontSize: '14px', margin: '0 0 5px' }}>{post.likes || 0} latidos</p>
              <p style={{ fontSize: '14px', margin: '0 0 10px' }}><b>{post.user_name}</b> {post.caption}</p>
              
              <div style={{ borderTop: '1px solid #fff5f7', paddingTop: '10px' }}>
                {post.comments?.map((c, idx) => (
                  <p key={idx} style={{ fontSize: '12px', margin: '3px 0' }}><b>{c.user_name}:</b> {c.text}</p>
                ))}
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <input placeholder="Comentar..." value={commentText[post.id] || ''} onChange={(e) => setCommentText({...commentText, [post.id]: e.target.value})} style={{ flex: 1, border: 'none', fontSize: '13px', outline: 'none', borderBottom: '1px solid #ffe4e8' }} />
                  <Send size={18} color="#db2777" onClick={() => handleComment(post.id)} style={{cursor:'pointer'}} />
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* VISTA BUCKET LIST */}
        {view === 'goals' && (
          <div style={{animation: 'fadeIn 0.5s'}}>
            <h2 style={{color:'#db2777', textAlign:'center', fontSize:'18px'}}>Nuestros Sueños ✈️</h2>
            {goals.map(goal => (
              <div key={goal.id} onClick={() => toggleGoal(goal)} style={{background:'white', padding:'15px', borderRadius:'15px', marginBottom:'10px', display:'flex', alignItems:'center', gap:'15px', cursor:'pointer'}}>
                {goal.completed ? <CheckCircle2 color="#10b981"/> : <Circle color="#d1d5db"/>}
                <span style={{textDecoration: goal.completed ? 'line-through' : 'none', color: goal.completed ? '#9ca3af' : '#374151'}}>{goal.title}</span>
              </div>
            ))}
            <div style={{display:'flex', gap:'10px', margin:'20px 0'}}>
              <input value={newGoal} onChange={e => setNewGoal(e.target.value)} placeholder="Nuevo sueño..." style={{flex:1, padding:'12px', borderRadius:'15px', border:'1px solid #ffe4e8', outline:'none'}} />
              <button onClick={handleAddGoal} style={{background:'#db2777', color:'white', border:'none', borderRadius:'15px', padding:'0 15px'}}><PlusSquare/></button>
            </div>
          </div>
        )}

        {/* VISTA NOTAS (STIKY NOTES) */}
        {view === 'notes' && (
          <div style={{animation: 'fadeIn 0.5s'}}>
            <div style={{ background: 'white', padding: '20px', borderRadius: '20px', marginBottom: '20px' }}>
              <textarea placeholder="Dile algo lindo..." value={newNote} onChange={(e) => setNewNote(e.target.value)} style={{ width: '100%', border: '1px solid #ffe4e8', borderRadius: '10px', padding: '10px', outline: 'none', height: '80px' }} />
              <button onClick={async () => {
                await supabase.from('notes').insert([{ content: newNote, user_name: currentUser, color: ['#fff9c4','#f1f8e9','#e3f2fd','#fce4ec'][Math.floor(Math.random()*4)] }]);
                setNewNote(''); fetchAll();
              }} style={{ width: '100%', marginTop: '10px', padding: '12px', background: '#db2777', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold' }}>Enviar 💌</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              {notes.map(note => (
                <div key={note.id} style={{ background: note.color, padding: '15px', borderRadius: '0 0 15px 0', borderLeft: '4px solid #db2777', boxShadow: '5px 5px 10px rgba(0,0,0,0.05)' }}>
                  <p style={{ fontSize: '13px', margin: 0, fontStyle: 'italic' }}>"{note.content}"</p>
                  <p style={{ fontSize: '10px', marginTop: '10px', textAlign: 'right', fontWeight: 'bold' }}>- {note.user_name}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VISTA PERFIL + MÚSICA + CÁPSULA + BESOS */}
        {view === 'profile' && (
          <div style={{ textAlign: 'center', padding: '20px', animation: 'fadeIn 0.5s' }}>
            <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 20px' }}>
              <img src={profiles[currentUser] || `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser}`} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '4px solid white', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} />
              <label style={{ position: 'absolute', bottom: 0, right: 0, background: '#db2777', padding: '8px', borderRadius: '50%', color: 'white', cursor: 'pointer' }}>
                <Camera size={20} />
                <input type="file" hidden accept="image/*" onChange={handleUpdateAvatar} />
              </label>
            </div>
            <h2 style={{ color: '#db2777', marginBottom: '5px' }}>{currentUser}</h2>
            <p style={{ color: '#f472b6', fontSize: '14px' }}>Amándonos desde el 21/09/23 ❤️</p>

            {/* CONTADOR DE BESOS */}
            <div onClick={darBeso} style={{ marginTop: '20px', background: 'white', padding: '15px', borderRadius: '20px', cursor: 'pointer', border: '1px solid #ffe4e8' }}>
              <div style={{fontSize: '30px'}}>💋</div>
              <div style={{fontWeight: 'bold', color: '#db2777'}}>{besos} Besos Enviados</div>
              <div style={{fontSize: '10px', color: '#9ca3af'}}>Toca para enviar uno</div>
            </div>

            <div style={{ marginTop: '25px', background: 'white', padding: '20px', borderRadius: '25px', border: '2px dashed #f9a8d4' }}>
               <h3 style={{color: '#db2777', fontSize: '16px'}}><Lock size={16}/> Mensaje Secreto</h3>
               {capsuleOpen ? (
                 <p style={{fontSize: '14px', color: '#4b5563', marginTop: '10px', fontStyle: 'italic'}}>"Prometo amarte hoy, mañana y siempre. Eres mi lugar favorito en el mundo."</p>
               ) : (
                 <button onClick={() => setCapsuleOpen(true)} style={{marginTop: '10px', background: '#f9a8d4', border: 'none', padding: '8px 15px', borderRadius: '10px', color: 'white', fontWeight: 'bold', cursor: 'pointer'}}>Revelar</button>
               )}
            </div>
          </div>
        )}
      </main>

      {/* NAVBAR */}
      <nav style={{ position: 'fixed', bottom: 0, width: '100%', backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', display: 'flex', justifyContent: 'space-around', padding: '15px 0 25px', borderTop: '1px solid #ffe4e8', zIndex: 100 }}>
        <ImageIcon onClick={() => setView('feed')} color={view === 'feed' ? "#db2777" : "#f9a8d4"} size={26} style={{cursor:'pointer'}} />
        <Gift onClick={() => setView('goals')} color={view === 'goals' ? "#db2777" : "#f9a8d4"} size={26} style={{cursor:'pointer'}} />
        <button onClick={() => setIsModalOpen(true)} style={{ backgroundColor: '#db2777', border: 'none', borderRadius: '50%', padding: '12px', marginTop: '-40px', boxShadow: '0 8px 25px rgba(219,39,119,0.3)', cursor:'pointer' }}>
          <PlusSquare color="white" size={28} />
        </button>
        <Sparkles onClick={showRandomMemory} color="#f9a8d4" size={26} style={{cursor:'pointer'}} />
        <User onClick={() => setView('profile')} color={view === 'profile' ? "#db2777" : "#f9a8d4"} size={26} style={{cursor:'pointer'}} />
        <StickyNote onClick={() => setView('notes')} color={view === 'notes' ? "#db2777" : "#f9a8d4"} size={26} style={{cursor:'pointer'}} />
      </nav>

      {/* MODAL FOTOS */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 200, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', width: '100%', maxWidth: '380px', borderRadius: '30px', padding: '25px', position: 'relative' }}>
            <X size={24} onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', right: '20px', top: '20px', cursor: 'pointer' }}/>
            <h2 style={{ textAlign: 'center', color: '#db2777', marginBottom: '20px' }}>Nuevo Recuerdo ✨</h2>
            <form onSubmit={async (e) => {
                e.preventDefault();
                if(!newPost.image) return;
                setLoading(true);
                const name = `${Date.now()}-${newPost.image.name}`;
                await supabase.storage.from(BUCKET_NAME).upload(name, newPost.image);
                const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(name);
                await supabase.from('posts').insert([{ user_name: currentUser, image_url: publicUrl, caption: newPost.caption, likes: 0 }]);
                setIsModalOpen(false); setPreview(null); fetchAll(); setLoading(false);
            }} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <label style={{ cursor: 'pointer' }}>
                <div style={{ width: '100%', aspectRatio: '1/1', background: '#fff5f7', border: '2px dashed #f9a8d4', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {preview ? <img src={preview} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Camera color="#f9a8d4" size={40} />}
                </div>
                <input type="file" hidden accept="image/*" onChange={(e) => { const f = e.target.files[0]; if(f){ setNewPost({...newPost, image: f}); setPreview(URL.createObjectURL(f)); } }} />
              </label>
              <textarea placeholder="Descripción..." onChange={(e) => setNewPost({...newPost, caption: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #ffe4e8', outline: 'none' }} />
              <button disabled={loading} style={{ background: '#db2777', color: 'white', padding: '12px', borderRadius: '10px', border: 'none', fontWeight: 'bold' }}>{loading ? "Subiendo..." : "Publicar"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App