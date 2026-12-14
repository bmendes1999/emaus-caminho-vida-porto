import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "../style/noticias.css";

const Noticias = () => {
  const [noticia, setNoticia] = useState(null);
  const [noticias, setNoticias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  useEffect(() => {
    setLoading(true);
    setErro("");
    setNoticia(null);

    /* ======================================== */
    /* NOTÍCIA COMPLETA */
    /* ======================================== */
    if (id) {
      fetch(`${process.env.REACT_APP_API_URL}/api/noticia/${id}`)
        .then((response) => {
          if (!response.ok) throw new Error("Erro ao obter a notícia.");
          return response.json();
        })
        .then((data) => {
          setNoticia(data);
          setLoading(false);
        })
        .catch((error) => {
          console.error(error);
          setErro("Não foi possível carregar a notícia.");
          setLoading(false);
        });
      return;
    }

    /* ======================================== */
    /* LISTA DE NOTÍCIAS */
    /* ======================================== */
    fetch(`${process.env.REACT_APP_API_URL}/api/noticias`)
      .then((response) => {
        if (!response.ok) throw new Error("Erro ao obter as notícias.");
        return response.json();
      })
      .then((data) => {
        setNoticias(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setErro("Não foi possível carregar as notícias.");
        setLoading(false);
      });
  }, [id]);

  return (
    <div className="noticias-container">
      {/* ======================================== */}
      {/* HERO */}
      {/* ======================================== */}
      <section className="noticias-hero">
        <img
          src="/imagens/noticias.webp"
          alt="Notícias Emaús Caminho e Vida"
          className="noticias-hero-image"
        />
        <div className="noticias-hero-content">
          <h1>Notícias</h1>
          <p>As notícias da Emaús Caminho e Vida</p>
        </div>
      </section>

      {/* ======================================== */}
      {/* CARREGAMENTO */}
      {/* ======================================== */}
      {loading && (
        <section className="noticias-section">
          <p className="noticia-status">A carregar...</p>
        </section>
      )}

      {/* ======================================== */}
      {/* ERRO */}
      {/* ======================================== */}
      {!loading && erro && (
        <section className="noticias-section">
          <p className="noticia-status noticia-erro">{erro}</p>
        </section>
      )}

      {/* ======================================== */}
      {/* LISTA DE NOTÍCIAS */}
      {/* ======================================== */}
      {!loading && !erro && !id && (
        <section className="noticias-section">
          {noticias.length > 0 ? (
            <div className="noticias-grid">
              {noticias.map((item) => (
                <article className="noticia-card" key={item.id}>
                  {item.imagem && (
                    <div className="noticia-imagem">
                      <img src={item.imagem} alt={item.titulo} />
                    </div>
                  )}

                  <div className="noticia-content">
                    <h3>{item.titulo}</h3>
                    <p className="noticia-data">{item.data}</p>
                    <p className="noticia-descricao">{item.resumo}</p>

                    <Link
                      to={`/noticias?id=${item.id}`}
                      className="noticia-link"
                    >
                      Ler notícia <span>→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="noticia-status">Não existem notícias disponíveis.</p>
          )}
        </section>
      )}

      {/* ======================================== */}
      {/* NOTÍCIA COMPLETA */}
      {/* ======================================== */}
      {!loading && !erro && id && noticia && (
        <section className="noticias-section">
          <article className="noticia-completa">
            {noticia.imagem && (
              <div className="noticia-imagem">
                <img src={noticia.imagem} alt={noticia.titulo} />
              </div>
            )}

            <div className="noticia-content">
              <h2>{noticia.titulo}</h2>
              <p className="noticia-data">{noticia.data}</p>

              <div className="noticia-descricao">
                {Array.isArray(noticia.conteudo) ? (
                  noticia.conteudo.map((paragrafo, index) => (
                    <p key={index}>{paragrafo}</p>
                  ))
                ) : (
                  <p>{noticia.conteudo || "Sem conteúdo disponível."}</p>
                )}
              </div>
            </div>
          </article>
        </section>
      )}
    </div>
  );
};

export default Noticias;