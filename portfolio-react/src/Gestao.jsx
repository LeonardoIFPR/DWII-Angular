import { useEffect, useState } from 'react';
import API from './api.js';
import NovoProjeto from './NovoProjeto.jsx';

function Gestao() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token') ?? '');
  const [erro, setErro] = useState('');
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erroProjetos, setErroProjetos] = useState('');
  const [atualizacao, setAtualizacao] = useState(0);
  const [projetoEditando, setProjetoEditando] = useState(null);
  const [avisoSessao, setAvisoSessao] = useState('');

  useEffect(() => {
    if (!token) return;
    let ativo = true;
    async function carregarProjetos() {
      setCarregando(true);
      setErroProjetos('');
      try {
        const resposta = await fetch(API + '/api/projetos/todos', {
          headers: { Authorization: 'Bearer ' + token },
        });
        const dados = await resposta.json();
        if (!resposta.ok) throw new Error(dados.erro || 'Erro ao carregar projetos');
        if (ativo) setProjetos(dados);
      } catch (falha) {
        if (ativo) setErroProjetos(falha instanceof TypeError ? 'A API está indisponível. Tente novamente mais tarde.' : 'Não foi possível carregar os projetos: ' + falha.message);
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    carregarProjetos();
    return () => { ativo = false; };
  }, [token, atualizacao]);

  async function excluir(id) {
    if (!window.confirm('Deseja excluir este projeto?')) return;
    setErroProjetos('');
    try {
      const resposta = await fetch(API + '/api/projetos/' + id, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token },
      });
      if (resposta.status === 401) { sessaoExpirada(); return; }
      if (!resposta.ok) {
        const dados = await resposta.json();
        throw new Error(dados.erro || 'Erro ao excluir projeto');
      }
      setProjetos((anteriores) => anteriores.filter((projeto) => projeto.id !== id));
    } catch (falha) {
      setErroProjetos('Não foi possível excluir o projeto: ' + falha.message);
    }
  }

  async function entrar(e) {
    e.preventDefault();
    setErro('');
    try {
      const resposta = await fetch(API + '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, senha: senha }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        throw new Error(dados.erro);
      }
      localStorage.setItem('token', dados.token);
      setToken(dados.token);
    } catch (falha) {
      setErro(falha instanceof TypeError ? 'A API está indisponível. Tente entrar novamente mais tarde.' : 'Não deu para entrar: ' + falha.message);
    }
  }

  function sair() {
    localStorage.removeItem('token');
    setToken('');
    setProjetos([]);
    setErroProjetos('');
    setProjetoEditando(null);
  }

  function sessaoExpirada() {
    sair();
    setAvisoSessao('Sua sessão expirou. Entre novamente para continuar.');
  }

  if (!token) {
    return (
      <section className="gestao">
        <h2>Gestão</h2>
        {avisoSessao && <p className="aviso">{avisoSessao}</p>}
        <form onSubmit={entrar}>
          <label>
            E-mail
            <input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Senha
            <input name="senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} />
          </label>
          <button type="submit">Entrar</button>
        </form>
        {erro && <p className="erro">{erro}</p>}
      </section>
    );
  }

  return (
    <section className="gestao">
      <h2>Gestão</h2>
      <p>Você entrou. O token está guardado.</p>
      <NovoProjeto key={projetoEditando?.id ?? "novo"} token={token} projeto={projetoEditando} sessaoExpirada={sessaoExpirada} cancelarEdicao={() => setProjetoEditando(null)} aoSalvar={() => { setProjetoEditando(null); setAtualizacao((valor) => valor + 1); }} />
      <h3>Projetos cadastrados</h3>
      {carregando && <p>Carregando projetos...</p>}
      {erroProjetos && <p className="erro">{erroProjetos}</p>}
      {!carregando && !erroProjetos && projetos.length === 0 && <p>Nenhum projeto cadastrado.</p>}
      <div className="cards">
        {projetos.map((projeto) => (
          <article className="card" key={projeto.id}>
            <h3>{projeto.nome}</h3>
            <p>{projeto.descricao}</p>
            <p>{projeto.ano} — {projeto.status}</p>
            <button type="button" onClick={() => setProjetoEditando(projeto)}>Editar</button>
            <button type="button" onClick={() => excluir(projeto.id)}>Excluir</button>
          </article>
        ))}
      </div>
      <button onClick={sair}>Sair</button>
    </section>
  );
}

export default Gestao;