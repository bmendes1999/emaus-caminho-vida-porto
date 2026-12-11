require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  }
);

/* =========================== */
/* LISTA DE NOTÍCIAS (todas) */
/* =========================== */
app.get("/api/noticias", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("noticias")
      .select("id, titulo, resumo, data, imagem")
      .eq("publicado", true)
      .order("criado_em", { ascending: false });

    if (error) throw error;

    const limpas = (data || []).map((n) => ({
      ...n,
      titulo: (n.titulo || "").trim(),
      resumo: (n.resumo || "").trim(),
      data: (n.data || "").trim(),
      imagem: (n.imagem || "").trim(),
    }));

    res.json(limpas);
  } catch (error) {
    console.error("Erro ao obter notícias:", error.message);
    res.status(500).json({ erro: "Não foi possível obter as notícias." });
  }
});

/* =========================== */
/* NOTÍCIAS EM DESTAQUE (Home) */
/* =========================== */
app.get("/api/noticias/destaque", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("noticias")
      .select("id, titulo, resumo, data, imagem")
      .eq("publicado", true)
      .eq("destaque", true)
      .order("criado_em", { ascending: false })
      .limit(3);

    if (error) throw error;

    const limpas = (data || []).map((n) => ({
      ...n,
      titulo: (n.titulo || "").trim(),
      resumo: (n.resumo || "").trim(),
      data: (n.data || "").trim(),
      imagem: (n.imagem || "").trim(),
    }));

    res.json(limpas);
  } catch (error) {
    console.error("Erro ao obter destaques:", error.message);
    res.status(500).json({ erro: "Não foi possível obter os destaques." });
  }
});

/* =========================== */
/* NOTÍCIA INDIVIDUAL */
/* =========================== */
app.get("/api/noticia/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("noticias")
      .select("*")
      .eq("id", id)
      .eq("publicado", true)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ erro: "Notícia não encontrada." });
    }

    // Limpar os campos de texto e remover os antigos
    const limpa = {
      id: data.id,
      titulo: (data.titulo || "").trim(),
      resumo: (data.resumo || "").trim(),
      data: (data.data || "").trim(),
      imagem: (data.imagem || "").trim(),
      conteudo: data.conteudo,
    };

    res.json(limpa);
  } catch (error) {
    console.error("Erro ao obter notícia:", error.message);
    res.status(500).json({ erro: "Não foi possível obter a notícia." });
  }
});


/* =========================== */
/* SERVIDOR */
/* =========================== */
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor ativo na porta ${PORT}`);
});