import { useEffect, useState } from 'react';
import API from './api.js';

function Catalogo() {
  const [tecnologias, setTecnologias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    async function carregar() {
      try {
        const resposta = await fetch(API + '/api/tecnologias');
        const dados = await resposta.json();
        if (!resposta.ok) {
          throw new Error(dados.erro || 'Erro ao carregar catálogo');
        }
        setTecnologias(dados);
      } catch {
        try {
          const respostaReserva = await fetch(import.meta.env.BASE_URL + 'tecnologias.json');
          if (!respostaReserva.ok) throw new Error('Cópia indisponível');
          setTecnologias(await respostaReserva.json());
          setAviso('A API está indisponível. Exibindo uma cópia de reserva do catálogo.');
        } catch {
          setErro('Não foi possível carregar o catálogo nem a cópia de reserva.');
        }
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  return (
    <section className="catalogo">
      <h2>Catálogo de tecnologias</h2>
      {carregando && <p>Carregando catálogo...</p>}
      {erro && <p className="erro">{erro}</p>}
      {aviso && <p className="aviso">{aviso}</p>}
      {!carregando && !erro && tecnologias.length === 0 && <p>Nenhuma tecnologia cadastrada.</p>}
      <div className="cards">
        {tecnologias.map((t) => (
          <article className="card" key={t.id}>
            <h3>{t.nome}</h3>
            <p className="meta">{t.categoria} - {t.ano_criacao}</p>
            <p>{t.descricao}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Catalogo;
