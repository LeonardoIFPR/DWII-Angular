import { useState } from 'react';
import API from './api.js';

function NovoProjeto({ token, aoSalvar, projeto, cancelarEdicao, sessaoExpirada }) {
  const [nome, setNome] = useState(projeto?.nome ?? '');
  const [descricao, setDescricao] = useState(projeto?.descricao ?? '');
  const [tecnologias, setTecnologias] = useState(projeto?.tecnologias ?? '');
  const [ano, setAno] = useState(projeto?.ano ?? '');
  const [link_github, setLinkGithub] = useState(projeto?.link_github ?? '');
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');

  async function salvar(e) {
    e.preventDefault();
    setAviso('');
    setErro('');
    try {
      const resposta = await fetch(API + '/api/projetos' + (projeto ? '/' + projeto.id : ''), {
        method: projeto ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token,
        },
        body: JSON.stringify({ nome: nome, descricao: descricao, tecnologias: tecnologias, ano: Number(ano), link_github: link_github }),
      });
      if (resposta.status === 401) { sessaoExpirada(); return; }
      const dados = await resposta.json();
      if (!resposta.ok) {
        throw new Error(dados.erro);
      }
      setAviso(projeto ? 'Projeto atualizado.' : 'Projeto ' + dados.id + ' cadastrado.');
      aoSalvar();
      setNome('');
      setDescricao('');
      setTecnologias('');
      setAno('');
      setLinkGithub('');
    } catch (falha) {
      setErro('Não deu para salvar: ' + falha.message);
    }
  }

  return (
    <form onSubmit={salvar}>
      <h3>{projeto ? 'Editar projeto' : 'Novo projeto'}</h3>
      <label>
        Nome
        <input name="nome" value={nome} onChange={(e) => setNome(e.target.value)} />
      </label>
      <label>
        Descrição
        <textarea name="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </label>
      <label>
        Tecnologias
        <input name="tecnologias" value={tecnologias} onChange={(e) => setTecnologias(e.target.value)} />
      </label>
      <label>
        Ano
        <input name="ano" type="number" required value={ano} onChange={(e) => setAno(e.target.value)} />
      </label>
      <label>
        Link do GitHub
        <input name="link_github" type="url" value={link_github} onChange={(e) => setLinkGithub(e.target.value)} />
      </label>
      <button type="submit">Salvar</button>
      {projeto && <button type="button" onClick={cancelarEdicao}>Cancelar edição</button>}
      {aviso && <p className="aviso">{aviso}</p>}
      {erro && <p className="erro">{erro}</p>}
    </form>
  );
}

export default NovoProjeto;