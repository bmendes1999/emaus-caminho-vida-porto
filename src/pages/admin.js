import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import "../style/admin.css";

const Admin = () => {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erroLogin, setErroLogin] = useState("");

  // Navegação
  const [activeTab, setActiveTab] = useState("noticias");

  // Estados Notícia
  const [titulo, setTitulo] = useState("");
  const [resumo, setResumo] = useState("");
  const [data, setData] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [destaque, setDestaque] = useState(false);
  const [publicado, setPublicado] = useState(true);
  const [imagem, setImagem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState("");

  // Listas
  const [voluntarios, setVoluntarios] = useState([]);
  const [noticias, setNoticias] = useState([]);
  const [mensagensContacto, setMensagensContacto] = useState([]);
  const [loadingListas, setLoadingListas] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

    useEffect(() => {
    if (session) carregarDados();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, activeTab]);
  const carregarDados = async () => {
    setLoadingListas(true);
    if (activeTab === "noticias") {
      const { data } = await supabase.from("noticias").select("*").order("criado_em", { ascending: false });
      setNoticias(data || []);
    } else if (activeTab === "voluntarios") {
      const { data } = await supabase.from("voluntarios").select("*").order("criado_em", { ascending: false });
      setVoluntarios(data || []);
    } else if (activeTab === "mensagens") {
      const { data } = await supabase.from("mensagens_contacto").select("*").order("criado_em", { ascending: false });
      setMensagensContacto(data || []);
    }
    setLoadingListas(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErroLogin("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErroLogin("Erro: " + error.message);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const apagarItem = async (tabela, id) => {
    if (window.confirm("Tens a certeza que queres apagar este item?")) {
      const { error } = await supabase.from(tabela).delete().eq("id", id);
      if (error) alert("Erro ao apagar: " + error.message);
      else carregarDados();
    }
  };

  const handleSubmitNoticia = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensagem("");

    try {
      let imagemUrl = "";
      if (imagem) {
        const fileExt = imagem.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from("noticias-imagens").upload(fileName, imagem);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("noticias-imagens").getPublicUrl(fileName);
        imagemUrl = data.publicUrl;
      }

      const conteudoArray = conteudo.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p.length > 0);

      const { error: dbError } = await supabase.from("noticias").insert({
        titulo, resumo, data, conteudo: conteudoArray, imagem: imagemUrl, destaque, publicado,
      });

      if (dbError) throw dbError;

      setMensagem("Notícia publicada com sucesso! ✅");
      setTitulo(""); setResumo(""); setData(""); setConteudo(""); setDestaque(false); setPublicado(true); setImagem(null);
      e.target.reset();
      carregarDados();
    } catch (error) {
      setMensagem("Erro ao publicar: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="admin-container">
        <div className="admin-login-box">
          <h2>Login - Administração</h2>
          {erroLogin && <p className="admin-erro">{erroLogin}</p>}
          <form onSubmit={handleLogin}>
            <input type="email" placeholder="O teu email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="A tua password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="submit">Entrar</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h2>Painel de Administração</h2>
        <button onClick={handleLogout} className="btn-logout">Sair</button>
      </div>

      <div className="admin-tabs">
        <button className={activeTab === "noticias" ? "active" : ""} onClick={() => setActiveTab("noticias")}>Notícias</button>
        <button className={activeTab === "voluntarios" ? "active" : ""} onClick={() => setActiveTab("voluntarios")}>Voluntários</button>
        <button className={activeTab === "mensagens" ? "active" : ""} onClick={() => setActiveTab("mensagens")}>Mensagens</button>
      </div>

      {/* NOTÍCIAS */}
      {activeTab === "noticias" && (
        <>
          {mensagem && <p className="admin-mensagem">{mensagem}</p>}
          <form onSubmit={handleSubmitNoticia} className="admin-form">
            <label>Título</label>
            <input type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
            <label>Data</label>
            <input type="text" value={data} onChange={(e) => setData(e.target.value)} required />
            <label>Resumo</label>
            <textarea value={resumo} onChange={(e) => setResumo(e.target.value)} rows="3" required />
            <label>Conteúdo Completo</label>
            <textarea value={conteudo} onChange={(e) => setConteudo(e.target.value)} rows="8" required />
            <label>Imagem</label>
            <input type="file" accept="image/*" onChange={(e) => setImagem(e.target.files[0])} />
            <div className="admin-checkboxes">
              <label><input type="checkbox" checked={destaque} onChange={(e) => setDestaque(e.target.checked)} /> Mostrar na homepage</label>
              <label><input type="checkbox" checked={publicado} onChange={(e) => setPublicado(e.target.checked)} /> Publicado</label>
            </div>
            <button type="submit" disabled={loading} className="btn-submit">{loading ? "A publicar..." : "Publicar"}</button>
          </form>

          <hr style={{ margin: "3rem 0", border: "0", borderTop: "1px solid #eee" }} />
          
          <h3>Notícias Publicadas</h3>
          {loadingListas ? <p>A carregar...</p> : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead><tr><th>Título</th><th>Data</th><th>Ações</th></tr></thead>
                <tbody>
                  {noticias.map((n) => (
                    <tr key={n.id}>
                      <td>{n.titulo}</td>
                      <td>{n.data}</td>
                      <td><button onClick={() => apagarItem("noticias", n.id)} className="btn-delete">Apagar</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* VOLUNTÁRIOS */}
      {activeTab === "voluntarios" && (
        <div className="admin-voluntarios-list">
          {loadingListas ? <p>A carregar...</p> : voluntarios.length === 0 ? <p>Ainda não existem inscrições.</p> : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead><tr><th>Data</th><th>Nome</th><th>Email</th><th>Contacto</th><th>Ações</th></tr></thead>
                <tbody>
                  {voluntarios.map((vol) => (
                    <tr key={vol.id}>
                      <td>{new Date(vol.criado_em).toLocaleDateString('pt-PT')}</td>
                      <td>{vol.nome}</td>
                      <td><a href={`mailto:${vol.email}`}>{vol.email}</a></td>
                      <td>{vol.contacto}</td>
                      <td><button onClick={() => apagarItem("voluntarios", vol.id)} className="btn-delete">Apagar</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MENSAGENS DE CONTACTO */}
      {activeTab === "mensagens" && (
        <div className="admin-mensagens-list">
          {loadingListas ? <p>A carregar...</p> : mensagensContacto.length === 0 ? <p>Não existem mensagens.</p> : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead><tr><th>Data</th><th>Nome</th><th>Email</th><th>Mensagem</th><th>Ações</th></tr></thead>
                <tbody>
                  {mensagensContacto.map((msg) => (
                    <tr key={msg.id}>
                      <td>{new Date(msg.criado_em).toLocaleDateString('pt-PT')}</td>
                      <td>{msg.nome}</td>
                      <td><a href={`mailto:${msg.email}`}>{msg.email}</a></td>
                      <td>{msg.mensagem}</td>
                      <td><button onClick={() => apagarItem("mensagens_contacto", msg.id)} className="btn-delete">Apagar</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Admin;