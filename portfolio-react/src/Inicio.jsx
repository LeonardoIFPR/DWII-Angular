import { useEffect, useState } from 'react';
import API from './api.js';
import CardProjeto from './CardProjeto.jsx';
import Contato from './Contato.jsx';
import Catalogo from './Catalogo.jsx';

function Inicio() {
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    async function carregar() {
      try {
        const resposta = await fetch(API + '/api/projetos');
        const dados = await resposta.json();
        if (!resposta.ok) {
          throw new Error(dados.erro || 'Erro ao carregar projetos');
        }
        setProjetos(dados);
      } catch {
        try {
          const respostaReserva = await fetch(import.meta.env.BASE_URL + 'projetos.json');
          if (!respostaReserva.ok) throw new Error('Cópia de reserva indisponível');
          const reserva = await respostaReserva.json();
          setProjetos(reserva);
          setAviso('A API está indisponível. Exibindo uma cópia de reserva dos projetos.');
        } catch {
          setErro('Não foi possível carregar os projetos nem a cópia de reserva.');
        }
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  return (
    <>
      <h2>Projetos</h2>
      {carregando && <p>Carregando projetos...</p>}
      {erro && <p className="erro">{erro}</p>}
      {aviso && <p className="aviso">{aviso}</p>}
      {!carregando && !erro && projetos.length === 0 && <p>Nenhum projeto cadastrado.</p>}
      <div className="cards">
        {projetos.map((p) => (
          <CardProjeto
            key={p.id}
            nome={p.nome}
            descricao={p.descricao}
            tecnologias={p.tecnologias}
            link_github={p.link_github}
            ano={p.ano}
          />
        ))}
      </div>
      <Catalogo />
      <Contato />
    </>
  );
}

export default Inicio;