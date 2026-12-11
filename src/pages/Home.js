import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import "../style/App.css";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

function Home() {
  const [noticias, setNoticias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/api/noticias/destaque`)
      .then((response) => response.json())
      .then((data) => {
        setNoticias(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setLoading(false);
      });
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        {/* Carrossel */}
        <Swiper
          modules={[Autoplay, Navigation, Pagination]}
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          loop={true}
          className="hero-slider"
        >
          <SwiperSlide>
            <img src="/imagens/imagem_home.jpg" alt="Emaús Caminho e Vida" />
          </SwiperSlide>
          <SwiperSlide>
            <img src="/imagens/imagem 1.png" alt="Emaús Caminho e Vida" />
          </SwiperSlide>
          <SwiperSlide>
            <img src="/imagens/imagem 2.png" alt="Emaús Caminho e Vida" />
          </SwiperSlide>
        </Swiper>

        {/* Citação Abbé Pierre (substitui o botão «Saiba Mais») */}
        <blockquote className="abbe-quote">
          <p>
            «Quando tu sofreres, ama mais forte. Ama aqueles que sofrem mais que tu.
            Que têm mais frio, mais fome e que estão mais sós consigo mesmos.
            Ama-os muito, mostrando-lhes toda a plenitude de que são capazes.»
          </p>
          <cite>— Abbé Pierre</cite>
        </blockquote>
      </section>

      {/* Notícias em Destaque */}
      <section className="features">
        <div className="news-header">
          <h2>Notícias em Destaque</h2>
        </div>

        {loading ? (
          <p className="news-status">A carregar notícias...</p>
        ) : noticias.length === 0 ? (
          <p className="news-status">Sem notícias de momento.</p>
        ) : (
          <div className="news-grid">
            {noticias.slice(0, 3).map((noticia) => (
              <article className="news-card" key={noticia.id}>
                <div className="news-image-container">
                  <img
                    src={noticia.imagem}
                    alt={noticia.titulo}
                    className="news-image"
                  />
                </div>

                <div className="news-card-content">
                  <span className="news-date">{noticia.data}</span>
                  <h3>{noticia.titulo}</h3>
                  <p>{noticia.resumo}</p>

                  <Link
                    to={`/noticias?id=${noticia.id}`}
                    className="news-link"
                  >
                    Ler notícia <span>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default Home;